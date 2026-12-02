# gateway code patterns (`java-remote`)

Read on demand when adding a new kind of building block. One short, compilable example per block; follow the existing code of the same feature first. Names are illustrative.

## Router

```java
@Configuration
public class OrdersRouter {

    @Bean
    public RouterFunction<ServerResponse> ordersRoutes(OrdersHandler handler) {
        return SpringdocRouteBuilder.route()
            .GET("/api/v1/orders/{orderId}", accept(MediaType.APPLICATION_JSON), handler::getById,
                ops -> ops.tag("orders").operationId("getOrderById")
                    .description("Returns one order owned by the caller")
                    .parameter(parameterBuilder().name("orderId").in(ParameterIn.PATH))
                    .response(responseBuilder().responseCode("200").implementation(OrderResponse.class))
                    .response(responseBuilder().responseCode("404"))
                    .response(responseBuilder().responseCode("503")))
            .build();
    }
}
```

## Handler

```java
@Component
@RequiredArgsConstructor
public class OrdersHandler {

    private static final Logger LOG = LoggerFactory.getLogger(OrdersHandler.class);

    private final IdentityService identityService;
    private final OrdersService ordersService;

    public Mono<ServerResponse> getById(ServerRequest request) {
        String orderId = request.pathVariable("orderId");
        return identityService.currentUser()
            .flatMap(user -> ordersService.getOrder(user, orderId))
            .flatMap(order -> ServerResponse.ok().bodyValue(ApiResponse.of(order)))
            .switchIfEmpty(ApiErrors.notFound("order_not_found", "Order not found"))
            .onErrorResume(AccessDeniedException.class, e -> ApiErrors.forbidden())
            .onErrorResume(DownstreamClientException.class, e -> ApiErrors.fromDownstream(e)) // meaningful 4xx (409, ...) propagated
            .onErrorResume(DownstreamUnavailableException.class, e -> {
                LOG.warn("Orders downstream unavailable, orderId={}", orderId, e);
                return ApiErrors.serviceUnavailable();
            })
            .onErrorResume(e -> !(e instanceof ResponseStatusException), e -> {
                LOG.error("Unexpected error loading order, orderId={}", orderId, e);
                return ApiErrors.internal(); // generic description, never e.getMessage()
            });
    }
}
```

## Downstream client

The `WebClient` bean is built in `config/` from the injected `WebClient.Builder` (so tracing, metrics, and codecs apply), with a base URL from `@ConfigurationProperties` and a Reactor Netty `responseTimeout`.

```java
@Component
public class OrdersClient {

    private static final ParameterizedTypeReference<ApiResponse<OrderDto>> ORDER = new ParameterizedTypeReference<>() {};

    private final WebClient webClient;
    private final CircuitBreaker circuitBreaker;

    public OrdersClient(@Qualifier("ordersWebClient") WebClient webClient, CircuitBreakerRegistry registry) {
        this.webClient = webClient;
        this.circuitBreaker = registry.circuitBreaker("orders");
    }

    public Mono<OrderDto> getOrder(String orderId) {
        return webClient.get().uri("/api/v1/orders/{id}", orderId)
            .exchangeToMono(response -> {
                HttpStatusCode status = response.statusCode();
                if (status.is2xxSuccessful()) return response.bodyToMono(ORDER).map(ApiResponse::content); // unwrap the envelope
                if (status.value() == 404) return response.releaseBody().then(Mono.empty());                // genuinely empty
                if (status.is4xxClientError()) return response.bodyToMono(ApiErrorResponse.class)
                    .flatMap(body -> Mono.error(new DownstreamClientException("orders", status, body)));
                return response.releaseBody().then(Mono.error(new DownstreamUnavailableException("orders", status)));
            })
            .timeout(Duration.ofSeconds(3))
            .transformDeferred(CircuitBreakerOperator.of(circuitBreaker))
            .onErrorMap(TimeoutException.class, e -> new DownstreamUnavailableException("orders", e))
            .onErrorMap(CallNotPermittedException.class, e -> new DownstreamUnavailableException("orders", e));
    }
}
```

## Tests

### Router + handler

```java
class OrdersHandlerTest {

    private final OrdersService ordersService = mock(OrdersService.class);
    private final IdentityService identityService = mock(IdentityService.class);
    private WebTestClient client;

    @BeforeEach
    void setUp() {
        var handler = new OrdersHandler(identityService, ordersService);
        client = WebTestClient.bindToRouterFunction(new OrdersRouter().ordersRoutes(handler)).build();
        when(identityService.currentUser()).thenReturn(Mono.just(TestUsers.customer("u-1")));
    }

    @Test
    void getById_returnsOrder() {
        when(ordersService.getOrder(any(), eq("o-1"))).thenReturn(Mono.just(TestOrders.order("o-1")));

        client.get().uri("/api/v1/orders/o-1").exchange()
            .expectStatus().isOk()
            .expectBody().jsonPath("$.content.id").isEqualTo("o-1");
    }

    @Test
    void getById_downstreamUnavailable_returns503WithGenericError() {
        when(ordersService.getOrder(any(), eq("o-1")))
            .thenReturn(Mono.error(new DownstreamUnavailableException("orders", new RuntimeException("boom"))));

        client.get().uri("/api/v1/orders/o-1").exchange()
            .expectStatus().isEqualTo(503)
            .expectBody()
            .jsonPath("$.errors[0].code").isEqualTo("service_unavailable")
            .jsonPath("$.errors[0].description").value(d -> assertThat((String) d).doesNotContain("boom"));
    }
}
```

### Security

Use the real `SecurityWebFilterChain` (for example `@WebFluxTest` with the security config imported) and `SecurityMockServerConfigurers.mockJwt()`:

```java
client.get().uri("/api/v1/orders/o-1").exchange().expectStatus().isUnauthorized();

client.mutateWith(mockJwt().authorities(new SimpleGrantedAuthority("SCOPE_orders:read")))
    .get().uri("/api/v1/orders/o-1").exchange().expectStatus().isOk();
```

### Service

```java
StepVerifier.create(service.getOrderSummary(user, "o-1"))
    .assertNext(summary -> assertThat(summary.items()).hasSize(2))
    .verifyComplete();

StepVerifier.create(service.getOrder(otherUser, "o-1"))
    .expectError(AccessDeniedException.class)
    .verify();
verifyNoInteractions(ordersClient); // forbidden: downstream never called
```

### Client

```java
server.enqueue(new MockResponse().setResponseCode(503));
StepVerifier.create(client.getOrder("o-1"))
    .expectError(DownstreamUnavailableException.class)
    .verify();

RecordedRequest request = server.takeRequest();
assertThat(request.getPath()).isEqualTo("/orders/o-1");
```
