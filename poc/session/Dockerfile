FROM ubuntu:22.04

# install dependencies for jdk and nix
# bash and curl are required for the nix installation script.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        # build-essential \
        openjdk-21-jre-headless \
        curl \
        bash \
        git \
        # sudo \
        xz-utils \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 8080

# install nix package manager

RUN mkdir -m 0755 /nix \
    && chown root /nix \
    && umask 0022 \
    && sh -c 'curl -L https://nixos.org/nix/install | sh -s -- --no-daemon --daemon-user-name ""'


# configure the environment to include nix paths
# nix profile must be sourced for the nix CLI tools to be available
# (in case kiril uses cli instead of some library).
ENV NIX_DIR=/home/runner/.nix-profile
ENV PATH="${NIX_DIR}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && \
    apt-get install -y nodejs && \
    npm install -g typescript-language-server typescript

# ENV RUSTUP_HOME=/usr/local/rustup \
#     CARGO_HOME=/usr/local/cargo \
#     PATH=/usr/local/cargo/bin:${PATH}
# RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
#     | sh -s -- -y --profile minimal --default-toolchain stable
    

# copy the fatJar into the container
COPY build/libs/my-app-1.0-fat.jar /app/app.jar

# ensure writable locations for npm and cargo
ENV RUSTUP_HOME=/root/.rustup \
    CARGO_HOME=/root/.cargo \
    NPM_CONFIG_CACHE=/root/.npm \
    PATH=/root/.cargo/bin:${PATH}

# pre-create writable dirs
RUN mkdir -p /root/.cargo /root/.rustup /root/.npm /home/runner/workspace

# RUN rustup default stable

WORKDIR /home/runner/workspace

# run as root (default)
CMD ["java", "-jar", "/app/app.jar"]
