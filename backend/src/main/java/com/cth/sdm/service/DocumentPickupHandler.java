package com.cth.sdm.service;

import java.util.Map;

public interface DocumentPickupHandler {
    String getHandlerType(); // FOLDER, SFTP, REST, MESSAGE_QUEUE
    void configure(Map<String, String> properties);
    void poll();
}
