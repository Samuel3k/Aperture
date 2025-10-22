FROM openjdk:21-jdk-slim

WORKDIR /app

COPY build/libs/my-app-1.0-fat.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
