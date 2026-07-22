package com.campusbus.entity;

import jakarta.persistence.Embeddable;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
@Data
@NoArgsConstructor
public class StudentRouteMapId implements Serializable {
    private Long studentId;
    private Long routeId;
    private Long stopId;
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        StudentRouteMapId that = (StudentRouteMapId) o;
        return Objects.equals(studentId, that.studentId) &&
                Objects.equals(routeId, that.routeId) &&
                Objects.equals(stopId, that.stopId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(studentId, routeId, stopId);
    }
}
