package com.moviereservation.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.init.DataSourceInitializer;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import javax.sql.DataSource;

/**
 * Spring JDBC Configuration.
 * Configures JdbcTemplate, NamedParameterJdbcTemplate, DataSourceTransactionManager,
 * and automatic schema/data initialization.
 * No ORM / Hibernate / JPA is utilized.
 */
@Configuration
@EnableTransactionManagement
public class DatabaseConfig {

    @Bean
    @Primary
    public JdbcTemplate jdbcTemplate(DataSource dataSource) {
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        jdbcTemplate.setQueryTimeout(30);
        return jdbcTemplate;
    }

    @Bean
    public NamedParameterJdbcTemplate namedParameterJdbcTemplate(DataSource dataSource) {
        return new NamedParameterJdbcTemplate(dataSource);
    }

    @Bean
    public PlatformTransactionManager transactionManager(DataSource dataSource) {
        return new DataSourceTransactionManager(dataSource);
    }

    @Bean
    public DataSourceInitializer dataSourceInitializer(DataSource dataSource) {
        DataSourceInitializer initializer = new DataSourceInitializer();
        initializer.setDataSource(dataSource);

        ResourceDatabasePopulator populator = new ResourceDatabasePopulator();
        try (java.sql.Connection conn = dataSource.getConnection()) {
            if (!conn.getMetaData().getDatabaseProductName().toLowerCase().contains("microsoft")) {
                throw new IllegalStateException("This application uses SQL Server SQL. Use the default SQL Server configuration.");
            }
            boolean exists;
            try (java.sql.ResultSet tables = conn.getMetaData().getTables(null, "dbo", "users", new String[]{"TABLE"})) {
                exists = tables.next();
            }
            if (!exists) populator.addScript(new ClassPathResource("schema-sqlserver.sql"));
            populator.addScript(new ClassPathResource("migration-persistence.sql"));
            populator.addScript(new ClassPathResource("migration-targeted-features.sql"));
        } catch (java.sql.SQLException ex) {
            throw new IllegalStateException("Cannot connect to SQL Server. Check DB_URL, DB_USERNAME and DB_PASSWORD.", ex);
        }
        populator.setContinueOnError(false);

        initializer.setDatabasePopulator(populator);
        return initializer;
    }
}
