package com.moviereservation.config;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class WebConfig implements WebMvcConfigurer {
 private final SessionGuard guard;
 public WebConfig(SessionGuard guard){this.guard=guard;}
 public void addInterceptors(InterceptorRegistry registry){registry.addInterceptor(guard);}
}
