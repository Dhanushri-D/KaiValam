package com.kaivalam.backend.inventory.service;

import com.kaivalam.backend.inventory.model.Material;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.IndexInfo;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class MaterialIndexMigrationRunner implements ApplicationRunner {

    private final MongoTemplate mongoTemplate;

    @Override
    public void run(ApplicationArguments args) {
        var indexOperations = mongoTemplate.indexOps(Material.class);
        for (IndexInfo index : indexOperations.getIndexInfo()) {
            boolean globalNameIndex = index.isUnique()
                    && index.getIndexFields().size() == 1
                    && "name".equals(index.getIndexFields().get(0).getKey());
            if (globalNameIndex) {
                indexOperations.dropIndex(index.getName());
                log.info("Removed the legacy global unique material-name index.");
            }
        }
    }
}
