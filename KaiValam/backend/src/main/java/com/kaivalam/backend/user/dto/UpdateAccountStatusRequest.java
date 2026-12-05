package com.kaivalam.backend.user.dto;

import com.kaivalam.backend.user.model.AccountStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateAccountStatusRequest {
    @NotNull(message = "Account status is required")
    private AccountStatus status;
}

