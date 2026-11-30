package com.lisovskyi.backend.hall.api;

import java.util.List;

public interface HallService {
    List<HallDto> findAll();

    HallDto getById(Long id);
}
