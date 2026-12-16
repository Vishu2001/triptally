# TripTally API image. Two stages: build the jar with the full JDK, then run it on a small JRE image.
# Build for Oracle's ARM servers with: docker buildx build --platform linux/arm64 -t triptally-api ./backend

FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
# Dependencies first: they change rarely, so Docker reuses this layer and rebuilds are fast.
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -q -DskipTests package && cp target/triptally-api-*.jar app.jar

FROM eclipse-temurin:21-jre
RUN useradd --system --no-create-home app
USER app
WORKDIR /app
COPY --from=build /app/app.jar app.jar
EXPOSE 8080
# Let Java use most of the container's memory limit instead of its small default.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
ENTRYPOINT ["java", "-jar", "app.jar"]
