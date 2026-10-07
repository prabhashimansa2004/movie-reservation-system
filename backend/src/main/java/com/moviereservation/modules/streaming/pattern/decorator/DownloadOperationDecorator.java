package com.moviereservation.modules.streaming.pattern.decorator;

/** Base Decorator that wraps another DownloadOperation. */
public abstract class DownloadOperationDecorator implements DownloadOperation {

    protected final DownloadOperation wrapped;

    protected DownloadOperationDecorator(DownloadOperation wrapped) {
        this.wrapped = wrapped;
    }
}
