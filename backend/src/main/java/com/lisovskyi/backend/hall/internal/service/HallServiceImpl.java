package com.lisovskyi.backend.hall.internal.service;

import com.lisovskyi.backend.hall.api.HallDto;
import com.lisovskyi.backend.hall.api.HallService;
import com.lisovskyi.backend.hall.internal.exception.HallNotFoundException;
import com.lisovskyi.backend.hall.internal.model.Hall;
import com.lisovskyi.backend.hall.internal.repository.HallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HallServiceImpl implements HallService {

    private final HallRepository hallRepository;

    @Override
    @Transactional(readOnly = true)
    public List<HallDto> findAll() {
        return hallRepository.findAll(Sort.by("id")).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public HallDto getById(Long id) {
        return hallRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new HallNotFoundException(id));
    }

    private HallDto toDto(Hall hall) {
        return new HallDto(
                hall.getId(),
                hall.getName(),
                hall.getDescription(),
                hall.getRows(),
                hall.getSeatsPerRow(),
                hall.getPhotoUrl()
        );
    }
}
