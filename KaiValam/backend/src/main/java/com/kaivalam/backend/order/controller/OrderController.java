package com.kaivalam.backend.order.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.model.OrderItem;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Customer and cluster order management with automatic BOM & MRP check")
public class OrderController {

    private final OrderService orderService;
    private final OrderItemRepository orderItemRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN','CUSTOMER')")
    @Operation(summary = "List orders scoped to authenticated user's role")
    public ApiResponse<PageResponse<Order>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(orderService.listOrdersForCurrentUser(page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN','CUSTOMER')")
    @Operation(summary = "Get order details and items (ownership enforced)")
    public ApiResponse<Map<String, Object>> detail(@PathVariable String id) {
        Order order = orderService.getOrderById(id);
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        return ApiResponse.ok(Map.of("order", order, "items", items));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER')")
    @Operation(summary = "Place a new order and evaluate BOM/MRP shortages")
    public ApiResponse<Order> create(@Valid @RequestBody CreateOrderRequest req) {
        Order order = orderService.createOrder(
                req.getCustomerProfileId(),
                req.getShippingAddress(),
                req.getPaymentMethod(),
                req.getExpectedDelivery(),
                req.getItems()
        );
        return ApiResponse.ok("Order created", order);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER')")
    @Operation(summary = "Cancel an eligible order before production starts")
    public ApiResponse<Order> cancel(@PathVariable String id, @RequestBody(required = false) Map<String, String> body) {
        return ApiResponse.ok("Order cancelled",
                orderService.cancelOrder(id, body != null ? body.get("reason") : null));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update order status (Admin only)")
    public ApiResponse<Order> updateStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Order status updated",
                orderService.updateStatusByAdmin(id, body.get("status"), body.get("note")));
    }

    @Getter @Setter
    public static class CreateOrderRequest {
        private String customerProfileId;
        private String shippingAddress;
        private String paymentMethod;
        private LocalDate expectedDelivery;
        @NotEmpty(message = "At least one order item is required")
        private List<OrderService.OrderItemInput> items;
    }
}

