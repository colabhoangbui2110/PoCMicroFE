# Micro-Frontend PoC - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[Container Application - React]
    B --> C[Module Federation]
    B --> D[Event Bus System]
    B --> E[Routing Orchestrator]
    
    C --> F[Products MFE - React]
    C --> G[User Profile MFE - Vue]
    C --> H[Dashboard MFE - Angular]
    
    D --> F
    D --> G
    D --> H
    
    E --> F
    E --> G
    E --> H
    
    F --> I[Products API]
    G --> J[User API]
    H --> K[Analytics API]
    
    subgraph "Frontend Layer"
        B
        F
        G
        H
    end
    
    subgraph "Integration Layer"
        C
        D
        E
    end
    
    subgraph "Backend Services"
        I
        J
        K
    end
```

## 2. Technology Description

* **Container**: React\@18 + Webpack Module Federation + React Router\@6

* **Products MFE**: React\@18 + Webpack Module Federation + Zustand

* **User Profile MFE**: Vue\@3 + Webpack Module Federation + Pinia

* **Dashboard MFE**: Angular\@16 + Webpack Module Federation + NgRx

* **Communication**: Custom Event Bus + RxJS + LocalStorage

* **Styling**: Tailwind CSS\@3 (shared design tokens)

* **Build Tools**: Webpack\@5 + Module Federation Plugin

## 3. Route Definitions

| Route      | Purpose                         | Micro-Frontend   | Internal Routes                                       |
| ---------- | ------------------------------- | ---------------- | ----------------------------------------------------- |
| /          | Home page redirect to products  | Container        | -                                                     |
| /products  | Product catalog and management  | Products MFE     | /products, /products/:id, /products/cart              |
| /profile   | User authentication and profile | User Profile MFE | /profile/login, /profile/dashboard, /profile/settings |
| /dashboard | Analytics and reporting         | Dashboard MFE    | /dashboard, /dashboard/reports, /dashboard/analytics  |
| /404       | Error handling                  | Container        | -                                                     |

## 4. API Definitions

### 4.1 Micro-Frontend Integration API

**Micro-Frontend Registration**

```typescript
interface MicroFrontendConfig {
  name: string;
  entry: string;
  routes: string[];
  exposedModules: Record<string, string>;
  dependencies?: string[];
}

// Container registration
window.registerMicroFrontend(config: MicroFrontendConfig): void
```

**Event Bus Communication**

```typescript
interface EventBusMessage {
  type: string;
  payload: any;
  source: string;
  timestamp: number;
}

// Publish event
window.eventBus.publish(message: EventBusMessage): void

// Subscribe to events
window.eventBus.subscribe(eventType: string, callback: (message: EventBusMessage) => void): () => void
```

**Shared State Management**

```typescript
interface SharedState {
  user: {
    id: string;
    name: string;
    email: string;
    isAuthenticated: boolean;
  };
  cart: {
    items: CartItem[];
    total: number;
  };
  theme: 'light' | 'dark';
}

// Get shared state
window.sharedState.get<T>(key: keyof SharedState): T

// Update shared state
window.sharedState.set<T>(key: keyof SharedState, value: T): void

// Subscribe to state changes
window.sharedState.subscribe<T>(key: keyof SharedState, callback: (value: T) => void): () => void
```

### 4.2 Routing API

**Route Navigation**

```typescript
interface NavigationOptions {
  replace?: boolean;
  state?: any;
  preserveQuery?: boolean;
}

// Navigate to route
window.router.navigate(path: string, options?: NavigationOptions): void

// Get current route info
window.router.getCurrentRoute(): {
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
  microFrontend: string;
}
```

### 4.3 Communication Patterns

**Cart Updates (Products → User Profile)**

```typescript
// Products MFE publishes cart update
window.eventBus.publish({
  type: 'CART_UPDATED',
  payload: { items: cartItems, total: cartTotal },
  source: 'products-mfe',
  timestamp: Date.now()
});

// User Profile MFE subscribes to cart updates
window.eventBus.subscribe('CART_UPDATED', (message) => {
  updateCartBadge(message.payload.items.length);
});
```

**Authentication State (User Profile → All MFEs)**

```typescript
// User Profile MFE updates auth state
window.sharedState.set('user', {
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  isAuthenticated: true
});

// Other MFEs subscribe to auth changes
window.sharedState.subscribe('user', (user) => {
  if (user.isAuthenticated) {
    showAuthenticatedUI();
  } else {
    showLoginPrompt();
  }
});
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Load Balancer] --> B[Container App Server]
    A --> C[Products MFE Server]
    A --> D[User Profile MFE Server]
    A --> E[Dashboard MFE Server]
    
    B --> F[Static Assets]
    C --> G[Static Assets]
    D --> H[Static Assets]
    E --> I[Static Assets]
    
    C --> J[Products API Gateway]
    D --> K[User API Gateway]
    E --> L[Analytics API Gateway]
    
    J --> M[Products Service]
    J --> N[Inventory Service]
    
    K --> O[Auth Service]
    K --> P[User Service]
    
    L --> Q[Analytics Service]
    L --> R[Reporting Service]
    
    subgraph "CDN Layer"
        F
        G
        H
        I
    end
    
    subgraph "API Layer"
        J
        K
        L
    end
    
    subgraph "Service Layer"
        M
        N
        O
        P
        Q
        R
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ CART_ITEM : has
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--|{ ORDER_ITEM : includes
    PRODUCT ||--|{ CART_ITEM : includes
    USER ||--o{ USER_SESSION : has
    USER ||--o{ ANALYTICS_EVENT : generates

    USER {
        string id PK
        string email
        string name
        string password_hash
        boolean is_authenticated
        timestamp created_at
        timestamp updated_at
    }
    
    PRODUCT {
        string id PK
        string name
        string description
        decimal price
        integer stock_quantity
        string category
        string image_url
        timestamp created_at
    }
    
    CART_ITEM {
        string id PK
        string user_id FK
        string product_id FK
        integer quantity
        timestamp added_at
    }
    
    ORDER {
        string id PK
        string user_id FK
        decimal total_amount
        string status
        timestamp created_at
    }
    
    ORDER_ITEM {
        string id PK
        string order_id FK
        string product_id FK
        integer quantity
        decimal unit_price
    }
    
    USER_SESSION {
        string id PK
        string user_id FK
        string session_token
        timestamp expires_at
        timestamp created_at
    }
    
    ANALYTICS_EVENT {
        string id PK
        string user_id FK
        string event_type
        json event_data
        string source_mfe
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**User Table**

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_authenticated BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

**Product Table**

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INTEGER DEFAULT 0,
    category VARCHAR(100),
    image_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
```

**Cart Items Table**

```sql
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    product_id UUID NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
```

**Analytics Events Table**

```sql
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    source_mfe VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_analytics_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_source ON analytics_events(source_mfe);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at DESC);
```

**Initial Data**

```sql
-- Sample products
INSERT INTO products (name, description, price, stock_quantity, category, image_url) VALUES
('Laptop Pro', 'High-performance laptop for professionals', 1299.99, 50, 'Electronics', '/images/laptop-pro.jpg'),
('Wireless Headphones', 'Premium noise-cancelling headphones', 299.99, 100, 'Electronics', '/images/headphones.jpg'),
('Coffee Maker', 'Automatic drip coffee maker', 89.99, 75, 'Home & Kitchen', '/images/coffee-maker.jpg');

-- Sample user
INSERT INTO users (email, name, password_hash) VALUES
('demo@example.com', 'Demo User', '$2b$10$example_hash_here');
```

