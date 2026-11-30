package com.lisovskyi.backend.user.internal.model;

import com.lisovskyi.backend.shared.model.BaseEntity;
import com.lisovskyi.backend.user.api.Provider;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

import static com.lisovskyi.backend.user.internal.model.UserConstants.*;

@Entity
@Table(name = "users")
@Getter
@AllArgsConstructor
@Builder
public class User extends BaseEntity<UUID> {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "id")
    private UUID id;

    @Column(name = "email", unique = true, nullable = false, length = EMAIL_MAX_LENGTH)
    private String email;

    @Column(name = "name", nullable = false, length = NAME_MAX_LENGTH)
    private String name;

    @Column(name = "password_hash", length = PASSWORD_HASH_LENGTH)
    private String password;

    @Column(name = "avatar_url", length = AVATAR_URL_MAX_LENGTH)
    private String avatarUrl;

    @Column(name = "provider", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private Provider provider;

    @Column(name = "provider_id", length = PROVIDER_ID_MAX_LENGTH)
    private String providerId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected User() {}
}
