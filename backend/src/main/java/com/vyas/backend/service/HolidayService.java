package com.vyas.backend.service;

import com.vyas.backend.entity.Holiday;
import com.vyas.backend.repository.HolidayRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class HolidayService {

    @Autowired
    private HolidayRepository holidayRepository;

    public void uploadHolidays(MultipartFile file) {
        System.out.println("📂 Starting holiday upload processing...");
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            List<Holiday> holidays = new ArrayList<>();
            String line;
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

            while ((line = reader.readLine()) != null) {
                // Skip empty lines
                if (line.trim().isEmpty())
                    continue;

                System.out.println("📄 Read line: [" + line + "]");

                // Split by comma to support CSV format "date1,date2" or "date1,"
                String[] parts = line.split(",");

                for (String part : parts) {
                    if (part.trim().isEmpty())
                        continue;

                    try {
                        // Handle potential BOM or whitespace
                        String cleanDate = part.trim().replace("\uFEFF", "");
                        LocalDate date = LocalDate.parse(cleanDate, formatter);
                        holidays.add(new Holiday(date));
                        System.out.println("   ✅ Parsed date: " + date);
                    } catch (Exception e) {
                        System.err
                                .println("   ⚠️ Skipping invalid date format: [" + part + "] Error: " + e.getMessage());
                    }
                }
            }

            // Overwrite existing holidays
            System.out.println("💾 Saving " + holidays.size() + " holidays to database...");
            holidayRepository.deleteAll();
            holidayRepository.saveAll(holidays);
            System.out.println("✅ Holidays saved successfully.");

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to parse CSV file: " + e.getMessage());
        }
    }

    public boolean isHoliday(LocalDate date) {
        return holidayRepository.existsById(date);
    }

    public boolean isWeekend(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        return day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY;
    }

    public boolean isWorkingDay(LocalDate date) {
        return !isWeekend(date) && !isHoliday(date);
    }
}
