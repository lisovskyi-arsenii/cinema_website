package com.lisovskyi.backend.user.internal.repository;

import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.internal.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByProviderAndProviderId(Provider provider, String providerId);

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
            INSERT INTO users (id, email, name, avatar_url, provider, provider_id)
            VALUES (:id, :email, :name, :avatarUrl, CAST(:provider AS provider), :providerId)
            ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    int insertExternalIfAbsent(
            @Param("id") UUID id,
            @Param("provider") String provider,
            @Param("providerId") String providerId,
            @Param("email") String email,
            @Param("name") String name,
            @Param("avatarUrl") String avatarUrl
    );
}
