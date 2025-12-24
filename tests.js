/**
 * Genesis3 Module Test Configuration - Redis Cloud Extension
 */

module.exports = {
  moduleId: 'extension-redis',
  moduleName: 'Redis Cloud Cache',

  scenarios: [
    {
      name: 'redis-cloud-spring',
      description: 'Redis Cloud with Spring Boot backend',
      config: {
        moduleId: 'cache-redis',
        kind: 'extension',
        type: 'cache',
        layers: ['backend', 'cicd'],
        enabled: true,
        fieldValues: {
          redisAccountKey: 'test-account-key',
          redisUserKey: 'test-user-key'
        }
      },
      boundBackendModule: {
        moduleId: 'backend-spring',
        provider: 'spring'
      },
      expectedFiles: [
        'backend-spring/src/main/resources/application-redis.yaml',
        'backend-spring/src/main/java/com/example/config/RedisConfig.java'
      ],
      expectedContent: {
        'backend-spring/src/main/resources/application-redis.yaml': [
          'spring:',
          'data:',
          'redis:',
          'host: ${REDIS_HOST:localhost}',
          'lettuce:',
          'pool:'
        ]
      }
    },
    {
      name: 'redis-cloud-django',
      description: 'Redis Cloud with Django backend',
      config: {
        moduleId: 'cache-redis',
        kind: 'extension',
        type: 'cache',
        layers: ['backend', 'cicd'],
        enabled: true,
        fieldValues: {
          redisAccountKey: 'test-account-key',
          redisUserKey: 'test-user-key'
        }
      },
      boundBackendModule: {
        moduleId: 'backend-drf',
        provider: 'drf'
      },
      expectedFiles: [
        'backend-drf/prj_testproject/settings/redis.py'
      ],
      expectedContent: {
        'backend-drf/prj_testproject/settings/redis.py': [
          'django_redis.cache.RedisCache',
          'CACHES',
          'REDIS_HOST',
          'REDIS_PORT'
        ]
      }
    },
    {
      name: 'redis-cloud-docker-compose',
      description: 'Redis local development with Docker Compose',
      config: {
        moduleId: 'cache-redis',
        kind: 'extension',
        type: 'cache',
        layers: ['backend', 'cicd'],
        enabled: true,
        fieldValues: {
          redisAccountKey: 'test-account-key',
          redisUserKey: 'test-user-key'
        }
      },
      boundBackendModule: {
        moduleId: 'backend-spring',
        provider: 'spring'
      },
      expectedFiles: [
        'zztestproject/docker-compose.yaml'
      ],
      expectedContent: {
        'zztestproject/docker-compose.yaml': [
          'redis:',
          'image: redis:7-alpine',
          'REDIS_HOST=redis',
          'REDIS_PORT=6379'
        ]
      }
    },
    {
      name: 'redis-cloud-cicd-fragment',
      description: 'Redis Cloud CI/CD provisioning fragment',
      config: {
        moduleId: 'cache-redis',
        kind: 'extension',
        type: 'cache',
        layers: ['backend', 'cicd'],
        enabled: true,
        fieldValues: {
          redisAccountKey: 'test-account-key',
          redisUserKey: 'test-user-key'
        }
      },
      providesFragments: {
        'cache-provider': {
          mode: 'conflict'
        },
        'redis-cloud-provision': {
          mode: 'append'
        },
        'docker-compose-redis': {
          mode: 'append'
        }
      }
    }
  ]
};
