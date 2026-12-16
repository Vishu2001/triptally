package dev.vishal.triptally;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling // checks for prices saved by another server (LiveCatalogRepository)
public class TripTallyApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(TripTallyApiApplication.class, args);
	}

}
