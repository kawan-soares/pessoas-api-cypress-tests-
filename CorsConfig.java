package com.example.pessoas.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Libera o CORS para que o front-end (rodando em outra porta, ex: 5500)
 * consiga chamar esta API rodando em localhost:8080.
 *
 * Em produção, o ideal é restringir allowedOrigins ao domínio real do
 * front-end, em vez de usar "*". Aqui está aberto por ser um ambiente
 * de estudo/portfólio.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS");
    }

}
