.PHONY: up down down-remove logs status neon-env run test jar native check-graalvm build-test build-prod

# Вираховуємо 75% ядер процесора
ifeq ($(OS),Windows_NT)
    # Кількість логічних процесорів у Windows
    TOTAL_CPUS := $(NUMBER_OF_PROCESSORS)
    CPUS_75 := $(shell powershell -NoProfile -Command "[math]::Floor($(TOTAL_CPUS) * 0.75)")
else
    # Для Linux та macOS
    CPUS_75 := $(shell (nproc --all 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 8) | awk '{print int($$1 * 0.75)}')
endif

# Гарантований fallback, якщо змінна виявилася порожньою
ifeq ($(strip $(CPUS_75)),)
    CPUS_75 := 6
endif

# Частка оперативної пам'яті, яку може зайняти збірка native-образу
MEM_PERCENT ?= 75

# -march=compatibility: бінарник запуститься і на старіших процесорах у хмарі
NATIVE_OPTIONS := --parallelism=$(CPUS_75) -J-XX:MaxRAMPercentage=$(MEM_PERCENT) -march=compatibility

# Локальна інфраструктура (PostgreSQL)
up:
	docker compose up -d

down:
	docker compose down

# Увага: видаляє і дані бази
down-remove:
	docker compose down -v

logs:
	docker compose logs -f

status:
	docker compose ps

# Підключення хмарної бази Neon: записує DB_* у .env (після neon env pull)
neon-env:
	bash scripts/neon-env.sh

# Запуск застосунку (читає .env)
run:
	./gradlew bootRun

test:
	./gradlew test --max-workers=$(CPUS_75)

# Звичайний JVM jar: build/libs/*.jar
jar:
	./gradlew bootJar --max-workers=$(CPUS_75)

check-graalvm:
	@command -v native-image >/dev/null 2>&1 || test -x "$$GRAALVM_HOME/bin/native-image" || \
		{ echo "Потрібен GraalVM 25 (задайте GRAALVM_HOME) або скористайтеся: make build-prod"; exit 1; }

# Native-бінарник: build/native/nativeCompile/backend
# --no-daemon, щоб native-image успадкував NATIVE_IMAGE_OPTIONS
native: check-graalvm
	NATIVE_IMAGE_OPTIONS="$(NATIVE_OPTIONS)" \
		./gradlew nativeCompile --no-daemon --max-workers=$(CPUS_75)

# Docker-образ на JVM
build-test:
	docker build \
		--build-arg BUILD_WORKERS=$(CPUS_75) \
		-f Dockerfile.jvm -t cinema-backend:jvm .

# Docker-образ із native-бінарником (локальний GraalVM не потрібен)
build-prod:
	docker build \
		--build-arg BUILD_WORKERS=$(CPUS_75) \
		--build-arg MEM_PERCENT=$(MEM_PERCENT) \
		-f Dockerfile.native -t cinema-backend:native .
