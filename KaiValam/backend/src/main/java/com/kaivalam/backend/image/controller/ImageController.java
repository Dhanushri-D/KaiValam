package com.kaivalam.backend.image.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.image.dto.ImageMetadataRequest;
import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.model.ImageMetadata;
import com.kaivalam.backend.image.service.ImageMetadataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/images")
@RequiredArgsConstructor
@Tag(name = "Images", description = "Image metadata registry with ownership checks and fallback support")
public class ImageController {

    private final ImageMetadataService imageMetadataService;

    @GetMapping("/{entityType}/{entityId}")
    @Operation(summary = "Get image metadata entries for an entity ordered by primary first")
    public ApiResponse<List<ImageMetadata>> listForEntity(
            @PathVariable ImageEntityType entityType,
            @PathVariable String entityId
    ) {
        return ApiResponse.ok(imageMetadataService.listForEntity(entityType, entityId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Attach image metadata record to a product, category, material, or profile")
    public ApiResponse<ImageMetadata> register(@Valid @RequestBody ImageMetadataRequest request) {
        return ApiResponse.ok("Image metadata saved", imageMetadataService.register(request));
    }

    @PatchMapping("/{id}/primary")
    @Operation(summary = "Set an image metadata record as the primary image")
    public ApiResponse<ImageMetadata> setPrimary(@PathVariable String id) {
        return ApiResponse.ok("Primary image updated", imageMetadataService.setPrimary(id));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Safely delete an image metadata entry and promote fallback primary if needed")
    public ApiResponse<Void> delete(@PathVariable String id) {
        imageMetadataService.delete(id);
        return ApiResponse.ok("Image removed safely", null);
    }
}
