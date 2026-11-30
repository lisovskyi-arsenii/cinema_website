package com.lisovskyi.backend.hall.api;

public record HallDto(
        Long id,
        String name,
        String description,
        int rows,
        int seatsPerRow,
        String photoUrl
) {}
