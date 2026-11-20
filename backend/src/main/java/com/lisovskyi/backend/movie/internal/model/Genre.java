package com.lisovskyi.backend.movie.internal.model;

import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import static com.lisovskyi.backend.movie.internal.model.GenreConstants.NAME_MAX_LENGTH;

@Entity
@Table(name = "genres")
@Getter
@AllArgsConstructor
@Builder
public class Genre extends BaseEntity<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "genres_id_seq")
    @SequenceGenerator(name = "genres_id_seq", sequenceName = "genres_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "name", unique = true, nullable = false, length = NAME_MAX_LENGTH)
    private String name;

    protected Genre() {}
}
