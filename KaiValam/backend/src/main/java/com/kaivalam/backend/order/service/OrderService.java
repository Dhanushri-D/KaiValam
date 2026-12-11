package com.kaivalam.backend.order.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.notification.service.NotificationService;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.model.OrderItem;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.procurement.model.PurchaseRequest;
import com.kaivalam.backend.procurement.repository.PurchaseRequestRepository;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProductRepository productRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final NotificationService notificationService;

    public Order createOrder(
            String customerProfileId,
            String shippingAddress,
            String paymentMethod,
            LocalDate expectedDelivery,
            List<OrderItemInput> items
    ) {
        if (items == null || items.isEmpty()) {
            throw new BadRequestException("Order must contain at least one item.");
        }

        UserPrincipal current = SecurityUtils.requireCurrentUser();
        CustomerProfile customer;
        if (current.getRole() == Role.CUSTOMER) {
            customer = customerProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        } else {
            customer = customerProfileRepository.findById(customerProfileId)
                    .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        }

        Map<String, InventoryItem> invByMat = inventoryItemRepository.findAll().stream()
                .collect(Collectors.toMap(InventoryItem::getMaterialId, i -> i, (a, b) -> a));

        BigDecimal totalAmount = BigDecimal.ZERO;
        int totalQty = 0;
        List<OrderItem> pendingItems = new ArrayList<>();
        List<PurchaseRequest.MrpLine> mrpLines = new ArrayList<>();
        boolean hasShortage = false;
        Product primaryProduct = null;

        for (OrderItemInput input : items) {
            if (input.quantity() <= 0) {
                throw new BadRequestException("Item quantity must be positive.");
            }
            Product prod = productRepository.findById(input.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + input.productId()));
            if (primaryProduct == null) primaryProduct = prod;

            BigDecimal lineTotal = prod.getPrice().multiply(BigDecimal.valueOf(input.quantity()));
            totalAmount = totalAmount.add(lineTotal);
            totalQty += input.quantity();

            pendingItems.add(OrderItem.builder()
                    .productId(prod.getId())
                    .productCode(prod.getProductCode())
                    .productNameSnapshot(prod.getName())
                    .artisanProfileId(prod.getArtisanProfileId())
                    .variation(input.variation() != null ? input.variation() : "Standard")
                    .quantity(input.quantity())
                    .unitPriceSnapshot(prod.getPrice())
                    .lineTotal(lineTotal)
                    .build());

            for (Product.BomLine bomLine : prod.getBom()) {
                double reqQty = Math.round(bomLine.getQtyPerUnit() * input.quantity() * 100.0) / 100.0;
                mrpLines.add(PurchaseRequest.MrpLine.builder()
                        .materialId(bomLine.getMaterialId())
                        .materialCode(bomLine.getMaterialCode())
                        .materialName(bomLine.getMaterialName())
                        .unit(bomLine.getUnit())
                        .requiredQty(reqQty)
                        .build());

                InventoryItem inv = invByMat.get(bomLine.getMaterialId());
                double usable = inv != null ? inv.getUsableQty() : 0.0;
                if (usable < reqQty) {
                    hasShortage = true;
                }
            }
        }

        ArtisanProfile assignedArtisan = primaryProduct.getArtisanProfileId() != null
                ? artisanProfileRepository.findById(primaryProduct.getArtisanProfileId()).orElse(null)
                : null;

        String orderStatus = hasShortage ? "MATERIALS_REQUIRED" : "CONFIRMED";
        LocalDate expDelivery = expectedDelivery != null ? expectedDelivery : LocalDate.now().plusDays(9);

        Order order = orderRepository.save(Order.builder()
                .orderCode(CodeGenerator.nextCode("ORD"))
                .customerProfileId(customer.getId())
                .customerUserId(customer.getUserId())
                .customerNameSnapshot(customer.getFullName())
                .customerPhoneSnapshot(customer.getPhone())
                .shippingAddressSnapshot(shippingAddress != null && !shippingAddress.isBlank()
                        ? shippingAddress.trim() : customer.getDeliveryAddress())
                .assignedArtisanId(assignedArtisan != null ? assignedArtisan.getId() : primaryProduct.getArtisanProfileId())
                .assignedGroup(assignedArtisan != null ? assignedArtisan.getGroupName() : "Cluster Production Group")
                .primaryProductId(primaryProduct.getId())
                .primaryProductName(primaryProduct.getName())
                .totalQuantity(totalQty)
                .totalAmount(totalAmount)
                .deliveryFee(totalAmount.compareTo(new BigDecimal("1500")) >= 0 ? BigDecimal.ZERO : new BigDecimal("60"))
                .paymentMethod(paymentMethod != null ? paymentMethod : "SIMULATED_OFFLINE")
                .paymentStatus("SIMULATED_CONFIRMED")
                .status(orderStatus)
                .orderDate(LocalDate.now())
                .expectedDelivery(expDelivery)
                .timeline(new ArrayList<>(List.of(
                        Order.TimelineEvent.builder()
                                .status("NEW")
                                .timestamp(Instant.now())
                                .note("Order placed for " + totalQty + " units")
                                .updatedByUserId(current.getId())
                                .build(),
                        Order.TimelineEvent.builder()
                                .status(orderStatus)
                                .timestamp(Instant.now())
                                .note(hasShortage
                                        ? "BOM check detected raw material shortage"
                                        : "All raw materials available in usable inventory")
                                .updatedByUserId(current.getId())
                                .build()
                )))
                .build());

        for (OrderItem oi : pendingItems) {
            oi.setOrderId(order.getId());
        }
        orderItemRepository.saveAll(pendingItems);

        customer.setOrdersCount(customer.getOrdersCount() + 1);
        customer.setTotalSpent(customer.getTotalSpent().add(order.getTotalAmount()));
        customerProfileRepository.save(customer);

        if (!mrpLines.isEmpty()) {
            purchaseRequestRepository.save(PurchaseRequest.builder()
                    .requestCode(CodeGenerator.nextCode("MRP"))
                    .orderId(order.getId())
                    .orderCode(order.getOrderCode())
                    .productId(primaryProduct.getId())
                    .productName(primaryProduct.getName())
                    .orderQty(totalQty)
                    .lines(mrpLines)
                    .status(hasShortage ? "SHORTAGE_DETECTED" : "READY")
                    .createdByUserId(assignedArtisan != null && assignedArtisan.getUserId() != null
                            ? assignedArtisan.getUserId() : current.getId())
                    .build());
        }

        List<String> stages = primaryProduct.getWorkflowStages() != null && !primaryProduct.getWorkflowStages().isEmpty()
                ? primaryProduct.getWorkflowStages()
                : List.of("Raw material preparation", "Crafting", "Finishing", "Quality inspection", "Packaging");

        productionPlanRepository.save(ProductionPlan.builder()
                .batchCode(CodeGenerator.nextCode("BAT"))
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .productId(primaryProduct.getId())
                .productNameSnapshot(primaryProduct.getName())
                .requiredQty(totalQty)
                .startDate(LocalDate.now())
                .targetDate(expDelivery)
                .priority(totalQty >= 50 ? "URGENT" : "NORMAL")
                .stages(stages)
                .assignedArtisanIds(assignedArtisan != null ? List.of(assignedArtisan.getId()) : List.of())
                .status(hasShortage ? "WAITING_FOR_MATERIALS" : "READY_FOR_PRODUCTION")
                .build());

        if (hasShortage) {
            notificationService.notifyRole("ADMIN",
                    "Material Shortage for " + order.getOrderCode(),
                    "BOM check flagged raw material shortage for " + totalQty + "x " + primaryProduct.getName(),
                    "/admin");
        }

        return order;
    }

    public PageResponse<Order> listOrdersForCurrentUser(int page, int size) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<Order> result;
        if (current.getRole() == Role.ADMIN) {
            result = orderRepository.findAll(pageable);
        } else if (current.getRole() == Role.CUSTOMER) {
            result = orderRepository.findByCustomerUserIdOrderByCreatedAtDesc(current.getId(), pageable);
        } else if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            result = orderRepository.findByAssignedArtisanIdOrderByCreatedAtDesc(artisan.getId(), pageable);
        } else {
            throw new ForbiddenException("Suppliers cannot access customer orders.");
        }
        return PageResponse.from(result);
    }

    public Order getOrderById(String id) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (current.getRole() == Role.CUSTOMER && !current.getId().equals(order.getCustomerUserId())) {
            throw new ForbiddenException("You can only view your own orders.");
        }
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            if (!artisan.getId().equals(order.getAssignedArtisanId())) {
                throw new ForbiddenException("You can only view orders assigned to you.");
            }
        }
        return order;
    }

    public Order cancelOrder(String orderId, String reason) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Order order = getOrderById(orderId);
        if (current.getRole() == Role.ARTISAN) {
            throw new ForbiddenException("Only customers or administrators can cancel orders.");
        }
        if (List.of("IN_PROGRESS", "READY_FOR_PACKAGING", "READY_FOR_DELIVERY", "DELIVERED", "COMPLETED").contains(order.getStatus())) {
            throw new BadRequestException("Orders already in production or delivery cannot be cancelled.");
        }
        order.setStatus("CANCELLED");
        order.getTimeline().add(Order.TimelineEvent.builder()
                .status("CANCELLED")
                .timestamp(Instant.now())
                .note(reason != null && !reason.isBlank() ? reason : "Order cancelled")
                .updatedByUserId(current.getId())
                .build());
        return orderRepository.save(order);
    }

    public Order updateStatusByAdmin(String orderId, String nextStatus, String note) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        order.setStatus(nextStatus);
        order.getTimeline().add(Order.TimelineEvent.builder()
                .status(nextStatus)
                .timestamp(Instant.now())
                .note(note != null && !note.isBlank() ? note : "Status updated to " + nextStatus)
                .updatedByUserId(current.getId())
                .build());
        return orderRepository.save(order);
    }

    public record OrderItemInput(String productId, String variation, int quantity) {}
}

