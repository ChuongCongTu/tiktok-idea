package com.tiktokidea.backend.module.idea.repository;

import com.tiktokidea.backend.module.idea.entity.Idea;
import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface IdeaRepository extends JpaRepository<Idea, Long> {

    @Query("""
        SELECT i FROM Idea i LEFT JOIN i.category cat
        WHERE i.user.id = :userId
          AND (:status IS NULL OR i.status = :status)
          AND (:search IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:categoryId IS NULL OR cat.id = :categoryId)
    """)
    Page<Idea> search(
            @Param("userId") Long userId,
            @Param("status") IdeaStatus status,
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );

    Optional<Idea> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, IdeaStatus status);

    // === MỚI: cho dashboard ===

    List<Idea> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("""
        SELECT i FROM Idea i
        WHERE i.user.id = :userId
          AND i.status = 'SCHEDULED'
          AND i.scheduledAt >= :now
        ORDER BY i.scheduledAt ASC
    """)
    List<Idea> findUpcomingScheduled(
            @Param("userId") Long userId,
            @Param("now") LocalDateTime now,
            Pageable pageable
    );

    @Query("""
        SELECT i FROM Idea i
        WHERE i.user.id = :userId
          AND i.status = 'POSTED'
          AND i.postedAt IS NOT NULL
        ORDER BY i.postedAt DESC
    """)
    List<Idea> findRecentlyPosted(
            @Param("userId") Long userId,
            Pageable pageable
    );
}