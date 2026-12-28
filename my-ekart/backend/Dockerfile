# syntax=docker/dockerfile:1
# My-Ekart backend: build with Maven, run on a JRE only (no compiler, no Maven, no sources).

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
# Dependencies in their own layer: re-downloaded only when pom.xml changes.
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -q -DskipTests package \
 && java -Djarmode=tools -jar target/my-ekart-backend-*.jar extract --layers --launcher --destination /app

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S ekart && adduser -S ekart -G ekart
# Layers from least to most often changed, so a code change rebuilds only the last one.
COPY --from=build /app/dependencies/ ./
COPY --from=build /app/spring-boot-loader/ ./
COPY --from=build /app/snapshot-dependencies/ ./
COPY --from=build /app/application/ ./
USER ekart
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
HEALTHCHECK --interval=15s --timeout=3s --start-period=40s \
  CMD wget -qO- http://127.0.0.1:8080/actuator/health/liveness || exit 1
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
