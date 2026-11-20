package com.lisovskyi.backend.user.internal.mapper;

import com.lisovskyi.backend.shared.security.SecurityUser;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.internal.model.User;
import org.mapstruct.Mapper;

@Mapper
public interface UserMapper {

    UserDto toDto(User user);

    SecurityUser toSecurityUser(User user);
}
