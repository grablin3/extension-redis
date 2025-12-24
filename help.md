# Redis Cloud Cache

This extension adds Redis caching to your backend application using Redis Cloud (cloud.redis.com). The database is automatically provisioned via the Redis Cloud API during deployment.

## What This Does

This extension provides:
- Automatic Redis database provisioning via Redis Cloud API
- Redis caching configuration for Spring Boot and Django
- Connection credentials stored in AWS Secrets Manager
- Local Redis container for development (Docker Compose)
- Connection pooling and SSL/TLS encryption

---

## Configuration Fields

### Redis Cloud Account Key `redisAccountKey`
**What it is**: Your Redis Cloud API account key for authentication.

**Where to find it**:
1. Log in to https://cloud.redis.com
2. Go to **Access Management** > **API Keys**
3. Click **Show** next to "Account Key"
4. Copy the displayed key

**Security**: This key is stored as a GitHub Actions secret and never exposed in logs.

---

### Redis Cloud User Key `redisUserKey`
**What it is**: Your Redis Cloud API user key for request authorization.

**Where to find it**:
1. Log in to https://cloud.redis.com
2. Go to **Access Management** > **API Keys**
3. Click **Add** to create a new user key (if you don't have one)
4. Copy the generated key

**Security**: This key is stored as a GitHub Actions secret and never exposed in logs.

**Why two keys?** Redis Cloud API requires both:
- **Account Key**: Identifies your Redis Cloud account
- **User Key**: Identifies who is making the API request

---

## How It Works

### Deployment Flow

1. **Bootstrap Workflow** runs after infrastructure setup
2. **Redis Cloud API** is called to provision a new database:
   - Lists your subscriptions (uses first if multiple)
   - Creates database named `{projectName}-cache`
   - Waits for database to be ready
3. **Connection details** are retrieved:
   - Host, port, password
   - Redis URL (with SSL)
4. **AWS Secrets Manager** stores credentials:
   - Secret name: `{projectName}/redis`
   - JSON format with all connection details
5. **Application** reads credentials at runtime via `init.sh`

### Runtime Configuration

Credentials are stored in AWS Secrets Manager:

**Secret**: `{projectName}/redis`

```json
{
  "REDIS_URL": "rediss://default:xxx@host:port",
  "REDIS_HOST": "redis-12345.cloud.redislabs.com",
  "REDIS_PORT": "12345",
  "REDIS_PASSWORD": "...",
  "REDIS_SSL_ENABLED": "true"
}
```

Your application's `init.sh` fetches this secret and sets environment variables before startup.

---

## Local Development

### Docker Compose (Recommended)

This extension adds a Redis service to your `docker-compose.yaml`:

```bash
# Start local Redis
docker-compose up redis

# Or start everything
docker-compose up
```

Local configuration:
- Host: `localhost` (or `redis` in Docker network)
- Port: `6379`
- Password: (none)
- SSL: disabled

### Manual Redis Installation

**Mac**:
```bash
brew install redis
brew services start redis
```

**Ubuntu/Linux**:
```bash
sudo apt install redis-server
sudo systemctl start redis
```

**Connect**:
```bash
redis-cli ping
# Should respond: PONG
```

---

## Using Redis in Your Application

### Spring Boot

Enable the redis profile:
```yaml
spring:
  profiles:
    active: redis
```

Use caching annotations:
```java
@Service
public class ProductService {

    @Cacheable(value = "products", key = "#id")
    public Product getProduct(Long id) {
        // This result will be cached
        return productRepository.findById(id).orElse(null);
    }

    @CacheEvict(value = "products", key = "#product.id")
    public Product updateProduct(Product product) {
        return productRepository.save(product);
    }

    @CacheEvict(value = "products", allEntries = true)
    public void clearProductCache() {
        // Clears all cached products
    }
}
```

Use RedisTemplate directly:
```java
@Autowired
private RedisTemplate<String, Object> redisTemplate;

public void cacheData(String key, Object value) {
    redisTemplate.opsForValue().set(key, value, Duration.ofHours(1));
}

public Object getCachedData(String key) {
    return redisTemplate.opsForValue().get(key);
}
```

### Django

Use Django's cache framework:
```python
from django.core.cache import cache

# Set a value
cache.set('my_key', 'my_value', timeout=3600)

# Get a value
value = cache.get('my_key')

# Delete a value
cache.delete('my_key')

# Cache decorator
from django.views.decorators.cache import cache_page

@cache_page(60 * 15)  # Cache for 15 minutes
def my_view(request):
    ...
```

Use as session backend (optional - uncomment in settings/redis.py):
```python
SESSION_ENGINE = 'django.contrib.sessions.backends.cache'
SESSION_CACHE_ALIAS = 'default'
```

---

## Common Issues

### "Redis Cloud API authentication failed"
**Problem**: Invalid API credentials.

**Solutions**:
- Verify Account Key and User Key in cloud.redis.com
- Check they're correctly stored in GitHub Secrets
- Ensure no extra spaces or newlines in the keys

### "No subscriptions found"
**Problem**: No Redis Cloud subscription exists.

**Solutions**:
- Log in to cloud.redis.com and create a subscription
- Free tier available for testing
- At least one subscription required before provisioning databases

### "Connection refused" (local development)
**Problem**: Local Redis not running.

**Solutions**:
- Start Redis: `docker-compose up redis` or `brew services start redis`
- Check port 6379 is not in use
- Verify Docker is running

### "WRONGPASS" or authentication error
**Problem**: Wrong password or SSL mismatch.

**Solutions**:
- Check REDIS_PASSWORD environment variable
- Ensure REDIS_SSL_ENABLED matches Redis Cloud settings
- Local Redis typically has no password

### "Connection timeout"
**Problem**: Can't reach Redis Cloud endpoint.

**Solutions**:
- Check VPC/network configuration
- Verify firewall rules allow outbound connections
- Check Redis Cloud database is active

---

## Best Practices

1. **Caching Strategy**:
   - Cache expensive computations
   - Set appropriate TTL (time-to-live)
   - Use cache invalidation on updates
   - Don't cache sensitive data

2. **Key Naming**:
   - Use prefixes: `user:123:profile`
   - Include version: `v1:products:active`
   - Be consistent across codebase

3. **Performance**:
   - Monitor cache hit/miss ratio
   - Adjust pool size based on usage
   - Use connection pooling

4. **Security**:
   - Always use SSL in production
   - Never log passwords
   - Rotate credentials periodically

---

## Cost Considerations

**Redis Cloud Pricing** (approximate):
- Free tier: 30MB RAM
- Essentials: Starting ~$7/month for 250MB
- Pro: Starting ~$60/month for 1GB
- Enterprise: Custom pricing

**Factors affecting cost**:
- Memory size
- Throughput
- High availability
- Multi-region replication

---

## Additional Resources

- **Redis Cloud Docs**: https://redis.io/docs/latest/operate/rc/
- **Redis Cloud API**: https://redis.io/docs/latest/operate/rc/api/
- **Spring Data Redis**: https://spring.io/projects/spring-data-redis
- **django-redis**: https://github.com/jazzband/django-redis
- **Redis Commands**: https://redis.io/commands/
