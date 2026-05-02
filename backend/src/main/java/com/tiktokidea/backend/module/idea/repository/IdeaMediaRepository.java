package com.tiktokidea.backend.module.idea.repository;

import com.tiktokidea.backend.module.idea.dto.IdeaMediaResponse;
import com.tiktokidea.backend.module.idea.entity.IdeaMedia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface IdeaMediaRepository extends JpaRepository<IdeaMedia, Long> {

    @Query("""
            SELECT new com.tiktokidea.backend.module.idea.dto.IdeaMediaResponse(
                m.id, m.idea.id, m.fileName, m.mimeType, m.fileSize, m.mediaType, m.createdAt)
            FROM IdeaMedia m
            WHERE m.idea.id = :ideaId AND m.idea.user.id = :userId
            ORDER BY m.createdAt ASC
            """)
    List<IdeaMediaResponse> findMetadataByIdeaIdAndUserId(
            @Param("ideaId") Long ideaId, @Param("userId") Long userId);

    @Query("""
            SELECT new com.tiktokidea.backend.module.idea.dto.IdeaMediaResponse(
                m.id, m.idea.id, m.fileName, m.mimeType, m.fileSize, m.mediaType, m.createdAt)
            FROM IdeaMedia m
            WHERE m.idea.id IN :ideaIds
            ORDER BY m.createdAt ASC
            """)
    List<IdeaMediaResponse> findMetadataByIdeaIds(@Param("ideaIds") List<Long> ideaIds);

    @Query("""
            SELECT m.fileData FROM IdeaMedia m
            WHERE m.id = :id AND m.idea.id = :ideaId AND m.idea.user.id = :userId
            """)
    Optional<byte[]> findFileDataByIdAndIdeaIdAndUserId(
            @Param("id") Long id, @Param("ideaId") Long ideaId, @Param("userId") Long userId);

    @Query("""
            SELECT CASE WHEN COUNT(m) > 0 THEN true ELSE false END
            FROM IdeaMedia m
            WHERE m.id = :id AND m.idea.id = :ideaId AND m.idea.user.id = :userId
            """)
    boolean existsByIdAndIdeaIdAndUserId(
            @Param("id") Long id, @Param("ideaId") Long ideaId, @Param("userId") Long userId);
}
