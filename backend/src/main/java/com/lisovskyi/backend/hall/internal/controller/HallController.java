package com.lisovskyi.backend.hall.internal.controller;

import com.lisovskyi.backend.hall.api.HallDto;
import com.lisovskyi.backend.hall.api.HallService;
import com.lisovskyi.backend.shared.annotation.HttpCache;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/v1/halls")
@RequiredArgsConstructor
@HttpCache(value = 10, unit = ChronoUnit.MINUTES, isPublic = true)
public class HallController {

    private final HallService hallService;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<HallDto> halls() {
        return hallService.findAll();
    }

    @GetMapping("/{hallId}")
    @ResponseStatus(HttpStatus.OK)
    public HallDto hall(@PathVariable Long hallId) {
        return hallService.getById(hallId);
    }
}
