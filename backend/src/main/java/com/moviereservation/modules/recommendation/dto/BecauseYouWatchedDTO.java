package com.moviereservation.modules.recommendation.dto;

import java.util.ArrayList;
import java.util.List;

public class BecauseYouWatchedDTO {
    private String referenceMovieTitle;
    private String referenceGenre;
    private Integer completionRate;
    private List<RecommendedMovieDTO> movies = new ArrayList<>();

    public BecauseYouWatchedDTO() {}

    public BecauseYouWatchedDTO(String referenceMovieTitle, String referenceGenre, Integer completionRate, List<RecommendedMovieDTO> movies) {
        this.referenceMovieTitle = referenceMovieTitle;
        this.referenceGenre = referenceGenre;
        this.completionRate = completionRate;
        this.movies = movies != null ? movies : new ArrayList<>();
    }

    public String getReferenceMovieTitle() { return referenceMovieTitle; }
    public void setReferenceMovieTitle(String referenceMovieTitle) { this.referenceMovieTitle = referenceMovieTitle; }

    public String getReferenceGenre() { return referenceGenre; }
    public void setReferenceGenre(String referenceGenre) { this.referenceGenre = referenceGenre; }

    public Integer getCompletionRate() { return completionRate; }
    public void setCompletionRate(Integer completionRate) { this.completionRate = completionRate; }

    public List<RecommendedMovieDTO> getMovies() { return movies; }
    public void setMovies(List<RecommendedMovieDTO> movies) { this.movies = movies; }
}
