package com.lisovskyi.backend.user.internal.controller;

import com.lisovskyi.backend.shared.annotation.CurrentUserId;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.api.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class MeController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<UserDto> me(@CurrentUserId UUID userId) {
        if (userId == null) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(userService.getById(userId));
    }
}
