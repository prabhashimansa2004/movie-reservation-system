package com.moviereservation.modules.streaming.service.impl;

import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;
import com.moviereservation.modules.streaming.model.DownloadRecord;
import com.moviereservation.modules.streaming.repository.StreamingRepository;
import com.moviereservation.modules.streaming.pattern.decorator.CoreDownloadOperation;
import com.moviereservation.modules.streaming.pattern.decorator.DownloadOperation;
import com.moviereservation.modules.streaming.pattern.decorator.PurchaseRequiredDownloadDecorator;
import com.moviereservation.modules.streaming.service.StreamingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StreamingServiceImpl implements StreamingService {

    private static final Logger log = LoggerFactory.getLogger(StreamingServiceImpl.class);

    private final StreamingRepository streamingRepository;
    private final com.moviereservation.modules.streaming.service.StreamingAccessService access;
    private final DownloadOperation downloadOperation;

    public StreamingServiceImpl(
            StreamingRepository streamingRepository,
            com.moviereservation.modules.streaming.service.StreamingAccessService access) {
        this.access = access;
        this.streamingRepository = streamingRepository;

        // Decorator Pattern: retain the original core download behaviour and wrap it
        // with the existing purchase-entitlement check.
        DownloadOperation coreDownload = new CoreDownloadOperation(streamingRepository);
        this.downloadOperation = new PurchaseRequiredDownloadDecorator(coreDownload, access);
    }

    @Override
    @Transactional
    public DownloadResponse generateOfflineDownload(DownloadRequest request) {
        log.info("Generating offline download for user_id={}, movie_id={}, quality={}", 
                request.getUserId(), request.getMovieId(), request.getQualityTier());

        return downloadOperation.execute(request);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DownloadResponse> getUserDownloads(Long userId) {
        List<DownloadRecord> records = streamingRepository.findDownloadsByUserId(userId);
        return records.stream().filter(r -> Boolean.TRUE.equals(access.access(userId,r.getMovieId()).get("purchased"))).map(r -> {
            String title = streamingRepository.getMovieTitleById(r.getMovieId());
            return DownloadResponse.builder()
                    .downloadId(r.getDownloadId())
                    .userId(r.getUserId())
                    .movieId(r.getMovieId())
                    .movieTitle(title)
                    .qualityTier(r.getQualityTier())
                    .signedDownloadUrl(streamingRepository.findStreamUrlByMovieId(r.getMovieId()).orElse(null))
                    .estimatedFileSize("Unknown")
                    .downloadedAt(r.getDownloadedAt())
                    .licenseNotice("Download request record")
                    .build();
        }).collect(Collectors.toList());
    }
}
