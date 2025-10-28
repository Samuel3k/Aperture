FROM ubuntu:22.04

# install dependencies for jdk and nix
# bash and curl are required for the nix installation script.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        openjdk-21-jre-headless \
        curl \
        bash \
        xz-utils \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory
WORKDIR /app

# Set build argument for application details
ARG JAR_FILE=build/libs/my-app-1.0-fat.jar app.jar

# install nix package manager

RUN mkdir -m 0755 /nix \
    && chown root /nix \
    && umask 0022 \
    && sh -c 'curl -L https://nixos.org/nix/install | sh -s -- --no-daemon --daemon-user-name ""'


# configure the environment to include nix paths
# nix profile must be sourced for the nix CLI tools to be available
# (in case kiril uses cli instead of some library).
ENV NIX_DIR=/root/.nix-profile
ENV PATH="${NIX_DIR}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && \
    apt-get install -y nodejs && \
    npm install -g typescript-language-server typescript

# copy the fatJar into the container
COPY ${JAR_FILE} /app/app.jar

# the session can now execute system calls to nix-shell nix-build etc
CMD ["java", "-jar", "/app/app.jar"]

