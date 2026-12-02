# business-svc code patterns (`net-services`)

Read on demand when adding a new kind of building block. One short example per block; follow the existing code of the same feature first. Illustrative names (`Orders`, `{Module}`) are placeholders for your own.

## Endpoints

```csharp
public static class OrdersEndpoints
{
    public static IEndpointRouteBuilder MapOrdersEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/orders")
            .WithTags("Orders")
            .RequireAuthorization(Policies.OrdersRead);

        group.MapGet("/{orderId:guid}", GetById)
            .WithName("getOrderById")
            .WithSummary("Returns one order owned by the caller");

        group.MapPost("/", Create)
            .AddEndpointFilter<ValidationFilter<CreateOrderRequest>>()
            .WithName("createOrder")
            .WithSummary("Creates an order")
            .Produces<ApiErrorResponse>(StatusCodes.Status400BadRequest);

        return app;
    }

    private static async Task<Results<Ok<ApiResponse<OrderResponse>>, NotFound<ApiErrorResponse>>> GetById(
        Guid orderId, ICurrentUser user, OrdersService service, CancellationToken ct)
    {
        var order = await service.GetForOwnerAsync(user.Id, orderId, ct);
        return order is null
            ? TypedResults.NotFound(ApiErrors.Single("order_not_found", "Order not found"))
            : TypedResults.Ok(ApiResponse.Of(order));
    }

    private static async Task<Created<ApiResponse<OrderResponse>>> Create(
        CreateOrderRequest request, ICurrentUser user, OrdersService service, CancellationToken ct)
    {
        var order = await service.CreateAsync(user.Id, request, ct);
        return TypedResults.Created($"/api/v1/orders/{order.Id}", ApiResponse.Of(order));
    }
}
```

## Validator and endpoint filter

```csharp
public sealed class CreateOrderRequestValidator : AbstractValidator<CreateOrderRequest>
{
    public CreateOrderRequestValidator()
    {
        RuleFor(r => r.Reference).NotEmpty().MaximumLength(64);
        RuleFor(r => r.Items).NotEmpty().Must(i => i.Count <= 100);
    }
}

public sealed class ValidationFilter<T>(IValidator<T> validator) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var request = context.Arguments.OfType<T>().First();
        var result = await validator.ValidateAsync(request, context.HttpContext.RequestAborted);
        return result.IsValid
            ? await next(context)
            : TypedResults.BadRequest(ApiErrors.FromValidation(result));   // one error per field, camelCase path
    }
}
```

## Service

```csharp
public sealed class OrdersService(IOrdersRepository repository, TimeProvider time)
{
    public async Task<OrderResponse?> GetForOwnerAsync(string ownerId, Guid orderId, CancellationToken ct)
    {
        var order = await repository.FindForOwnerAsync(ownerId, orderId, ct);   // owner filter lives in the query: not owned looks like not found
        return order?.ToResponse();
    }

    public async Task<OrderResponse> CreateAsync(string ownerId, CreateOrderRequest request, CancellationToken ct)
    {
        var order = Order.Create(Guid.CreateVersion7(), ownerId, request, time.GetUtcNow());
        await repository.AddAsync(order, ct);
        return order.ToResponse();
    }
}
```

## Composition root (essentials)

```csharp
builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });

builder.Services.AddAuthentication().AddJwtBearer();   // authority/audience from configuration
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy(Policies.OrdersRead, p => p.RequireAssertion(ctx => ctx.User.HasScope("orders:read")));

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddOrdersFeature();                   // registers the module's DbContext/Mongo client, repository, service, validators

app.UseExceptionHandler();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/api/health", new() { ResponseWriter = HealthWriter.StatusAndVersion }).AllowAnonymous(); // { status, version }
app.MapOrdersEndpoints();

public partial class Program;                            // for WebApplicationFactory<Program>
```

`HasScope` reads both claim names:

```csharp
public static bool HasScope(this ClaimsPrincipal user, string scope) =>
    user.FindAll("scope").Concat(user.FindAll("scp"))
        .SelectMany(c => c.Value.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        .Contains(scope);
```

Options with startup validation:

```csharp
builder.Services.AddOptions<OrdersOptions>()
    .BindConfiguration("Orders")
    .ValidateDataAnnotations()
    .ValidateOnStart();
```

## Repository (MongoDB)

```csharp
public sealed class OrdersRepository(IMongoDatabase database) : IOrdersRepository
{
    private readonly IMongoCollection<OrderDocument> _orders = database.GetCollection<OrderDocument>("orders");

    public async Task<OrderDocument?> FindForOwnerAsync(string ownerId, string orderId, CancellationToken ct) =>
        await _orders.Find(o => o.PublicId == orderId && o.OwnerId == ownerId).FirstOrDefaultAsync(ct);

    public async Task<IReadOnlyList<OrderDocument>> ListForOwnerAsync(string ownerId, int offset, int limit, CancellationToken ct) =>
        await _orders.Find(o => o.OwnerId == ownerId)
            .SortByDescending(o => o.CreatedAt).ThenBy(o => o.PublicId)
            .Skip(offset).Limit(limit)
            .ToListAsync(ct);

    public async Task<bool> UpdateStatusAsync(string orderId, long version, string status, CancellationToken ct)
    {
        var result = await _orders.UpdateOneAsync(
            o => o.PublicId == orderId && o.Version == version,
            Builders<OrderDocument>.Update.Set(o => o.Status, status).Inc(o => o.Version, 1),
            cancellationToken: ct);
        return result.ModifiedCount == 1;   // false → 409
    }
}
```

Every filter and sort above is backed by an index created in `Infrastructure/Mongo` (here `{ ownerId: 1, createdAt: -1, publicId: 1 }`). Mongo client registration:

```csharp
BsonSerializer.RegisterSerializer(new GuidSerializer(GuidRepresentation.Standard));   // once at startup
services.AddSingleton<IMongoClient>(sp => new MongoClient(sp.GetRequiredService<IOptions<MongoOptions>>().Value.ConnectionString));
services.AddSingleton(sp => sp.GetRequiredService<IMongoClient>().GetDatabase("business"));
services.AddHealthChecks().AddMongoDb();   // AspNetCore.HealthChecks.MongoDb
```

## Typed client

```csharp
services.AddHttpClient<ICatalogClient, CatalogClient>(c => c.BaseAddress = new Uri(options.CatalogBaseUrl))
    .AddStandardResilienceHandler(o => o.Retry.DisableForUnsafeHttpMethods());

public sealed class CatalogClient(HttpClient http) : ICatalogClient
{
    public async Task<ProductDto?> GetProductAsync(string productId, CancellationToken ct)
    {
        try
        {
            using var response = await http.GetAsync($"/api/v1/products/{Uri.EscapeDataString(productId)}", ct);
            if (response.StatusCode == HttpStatusCode.NotFound) return null;
            response.EnsureSuccessStatusCode();
            var body = await response.Content.ReadFromJsonAsync<ApiResponse<ProductDto>>(ct);
            return body?.Content;
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or BrokenCircuitException)
        {
            throw new DependencyUnavailableException("catalog", e);   // endpoints map it to 503
        }
    }
}
```

## Tests

Integration factory (PostgreSQL shown; MongoDB uses `Testcontainers.MongoDb` and `MongoDbBuilder`):

```csharp
public sealed class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _db = new PostgreSqlBuilder().WithImage("postgres:17").Build();   // match production major

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Orders", _db.GetConnectionString());
        builder.ConfigureTestServices(services =>
        {
            services.AddAuthentication(TestAuthHandler.Scheme)
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.Scheme, _ => { });
            services.AddSingleton<TimeProvider>(new FakeTimeProvider(new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero)));
        });
    }

    public async Task InitializeAsync()
    {
        await _db.StartAsync();
        using var scope = Services.CreateScope();   // creates the host, so the settings above are already applied
        await scope.ServiceProvider.GetRequiredService<OrdersDbContext>().Database.MigrateAsync();
    }

    public new Task DisposeAsync() => _db.DisposeAsync().AsTask();
}
```

`TestAuthHandler` builds the principal from test headers (user id, scopes); without the header it returns no result, which proves the `401` path.

Endpoint tests:

```csharp
public sealed class GetOrderTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task GetById_OrderOwnedByAnotherUser_Returns404()
    {
        var orderId = await factory.SeedOrderAsync(ownerId: "u-2");
        var client = factory.CreateClientAs(userId: "u-1", scopes: "orders:read");

        var response = await client.GetAsync($"/api/v1/orders/{orderId}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();
        Assert.Equal("order_not_found", body!.Errors[0].Code);
    }

    [Fact]
    public async Task GetById_WithoutScope_Returns403()
    {
        var client = factory.CreateClientAs(userId: "u-1", scopes: "");
        var response = await client.GetAsync($"/api/v1/orders/{Guid.CreateVersion7()}");
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }
}
```

Unit test with a fake clock:

```csharp
[Fact]
public async Task Cancel_AfterShipping_ReturnsConflict()
{
    var repository = Substitute.For<IOrdersRepository>();
    repository.FindForOwnerAsync("u-1", ShippedId, Arg.Any<CancellationToken>()).Returns(Orders.Shipped(ShippedId));
    var service = new OrdersService(repository, new FakeTimeProvider(Now));

    var result = await service.CancelAsync("u-1", ShippedId, CancellationToken.None);

    Assert.Equal(OrderError.AlreadyShipped, result.Error);
    await repository.DidNotReceiveWithAnyArgs().UpdateAsync(default!, default);
}
```


Module boundary (NetArchTest):

```csharp
[Fact]
public void Orders_DoesNotUseOtherModulesInternals() =>
    Assert.True(Types.InAssembly(typeof(OrdersEndpoints).Assembly)
        .That().ResideInNamespace("MyApp.Modules.Orders")
        .ShouldNot().HaveDependencyOnAny("MyApp.Modules.Billing.Internal", "MyApp.Modules.Shipping.Internal")
        .GetResult().IsSuccessful);
```

Typed client against a stub handler:

```csharp
[Fact]
public async Task GetProduct_On503_ThrowsDependencyUnavailable()
{
    var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));
    var client = new CatalogClient(new HttpClient(handler) { BaseAddress = new Uri("https://catalog.test") });

    await Assert.ThrowsAsync<DependencyUnavailableException>(() => client.GetProductAsync("p-1", CancellationToken.None));
    Assert.Equal(HttpMethod.Get, handler.LastRequest!.Method);
}
```
