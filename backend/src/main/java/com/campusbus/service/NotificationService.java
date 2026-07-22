package com.campusbus.service;

import com.campusbus.entity.Notification;
import com.campusbus.entity.User;
import com.campusbus.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    // In a real application, you would integrate Firebase Admin SDK here.
    // private FirebaseMessaging firebaseMessaging;

    public void sendPushNotification(User user, String title, String body, Notification.NotificationType type) {
        // 1. Save notification to DB
        Notification notif = new Notification();
        notif.setUser(user);
        notif.setMessage(body);
        notif.setType(type);
        notificationRepository.save(notif);

        // 2. Send push via FCM
        System.out.println("SIMULATING FCM PUSH TO: " + user.getEmail() + " | Title: " + title + " | Body: " + body);
        
        /*
        // Actual FCM implementation structure:
        try {
            // Assuming we stored the user's FCM token in the User entity
            String fcmToken = user.getFcmToken(); 
            if (fcmToken != null) {
                Message message = Message.builder()
                        .setToken(fcmToken)
                        .setNotification(com.google.firebase.messaging.Notification.builder()
                                .setTitle(title)
                                .setBody(body)
                                .build())
                        .build();
                firebaseMessaging.send(message);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        */
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserUserIdOrderBySentAtDesc(userId);
    }
}
