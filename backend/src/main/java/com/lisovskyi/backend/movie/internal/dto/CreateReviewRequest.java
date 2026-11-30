package com.lisovskyi.backend.movie.internal.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(

        @Min(1)
        @Max(10)
        int rating,

        @NotBlank
        @Size(max = 2000)
        String text
) {}
