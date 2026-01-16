package com.vyas.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import io.github.cdimascio.dotenv.Dotenv;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		// Load .env file and set as system properties
		try {
			Dotenv dotenv = Dotenv.configure()
					.directory("./src/main/resources")
					.ignoreIfMissing()
					.load();
			
			// Set all env variables as system properties so Spring can access them
			dotenv.entries().forEach(entry -> 
				System.setProperty(entry.getKey(), entry.getValue())
			);
			
			System.out.println("✅ Environment variables loaded from .env file");
		} catch (Exception e) {
			System.out.println("⚠️ No .env file found, using system environment variables");
		}
		
		SpringApplication.run(BackendApplication.class, args);
	}

}
