package com.moviereservation.modules.streaming.pattern.decorator;

import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;

/** Component interface in the Decorator Pattern. */
public interface DownloadOperation {
    DownloadResponse execute(DownloadRequest request);
}
