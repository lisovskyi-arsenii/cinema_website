package com.lisovskyi.backend.hall.internal.model;

import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import static com.lisovskyi.backend.hall.internal.model.HallConstants.*;

@Entity
@Table(name = "halls")
@Getter
@AllArgsConstructor
@Builder
public class Hall extends BaseEntity<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "halls_id_seq")
    @SequenceGenerator(name = "halls_id_seq", sequenceName = "halls_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "name", unique = true, nullable = false, length = NAME_MAX_LENGTH)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "rows", nullable = false)
    private Integer rows;

    @Column(name = "seats_per_row", nullable = false)
    private Integer seatsPerRow;

    @Column(name = "photo_url", length = PHOTO_URL_MAX_LENGTH)
    private String photoUrl;

    protected Hall() {}
}
