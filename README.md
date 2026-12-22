# **🐾 PawHome – Pet Adoption & Care Platform**

**Every Paw Deserves a Loving Home.**

PawHome is a web-based platform designed to connect homeless pets with responsible adopters and support pet owners through online shopping and pet care information.

Users can discover pets, view detailed pet profiles, submit adoption applications, browse pet products, and find veterinary hospitals.

**JavaScript Team Project · WEP & SNAC Generation 2027 · Class C · Group C4**

---

# **1\. Project Overview**

PawHome consists of three main modules.

### **1.1 Pet Adoption**

* Browse available dogs and cats.  
* Search and filter pets by type, breed, age, and gender.  
* View detailed pet profiles and photos.  
* View health and vaccination information when available.  
* Submit adoption applications online.  
* Track adoption application status.  
* Manage pet listings and adoption requests.

### **1.2 Pet Shop**

Four main product categories:

| Category | Products |
| ----- | ----- |
| Pet Food | Dog food, cat food, dry food, wet food, treats |
| Accessories | Collars, leashes, toys, bowls, pet carriers |
| Grooming Products | Shampoo, brushes, nail clippers, towels |
| Health Care Products | First aid kits, ear cleaners, dental care, hygiene products |

Additional features:

* Product search and filtering.  
* Product details.  
* Shopping cart.  
* Checkout.  
* Order history.  
* Order management.

### **1.3 Pet Care**

* Pet care guides.  
* Health and wellness tips.  
* Pet Hospital Partners directory.  
* Veterinary hospital information.  
* Hospital contact details and available services.  
* Search hospitals by location.

Hospital listings will initially be managed by administrators. Only hospitals that have agreed to the partnership and have been verified should be identified as official partners.

---

# **2\. User Roles**

| User Role | Responsibilities |
| ----- | ----- |
| Visitor | Browse pets, view products, and explore pet care information |
| Registered User / Adopter | Manage profile, submit adoption applications, shop, and track applications and orders |
| Administrator / Shelter Administrator | Manage pets, adoption applications, users, products, orders, and hospital listings |
| Hospital Partner (Future) | Manage hospital profiles and veterinary service information |

**MVP:** The first version focuses on Visitor, Registered User, and Administrator. Separate Hospital Partner accounts can be added in a future version.

---

# **3\. Project Departments and Responsibilities**

## **3.1 Frontend Development**

**Main responsibility:** Develop the website interface and user experience that adopters and administrators interact with in the browser.

### **Technologies**

| Technology | Purpose |
| ----- | ----- |
| HTML5 | Semantic page structure |
| CSS3 | Layout, styling, and responsive design |
| Vanilla JavaScript ES6+ | Website functionality and interactions |
| DOM Manipulation | Dynamically update website content |
| Fetch API | Communicate with backend REST APIs |
| Async/Await | Handle asynchronous API requests |
| Flexbox and CSS Grid | Responsive page layouts |
| Browser Storage / Cookies | Manage authentication state according to the chosen security design |

### **A. HTML5 – Semantic Markup**

* Structure the homepage.  
* Create pet listing and pet details pages.  
* Build login and registration forms.  
* Create adoption application forms.  
* Build the administrator dashboard.  
* Use semantic HTML elements and accessible form labels.  
* Use client-side validation attributes such as `required`, `type`, and `minlength`.

### **B. CSS3 – Layout and Styling**

* Create a consistent PawHome visual identity.  
* Build responsive layouts for desktop, tablet, and mobile.  
* Use Flexbox and CSS Grid.  
* Design pet cards and product cards.  
* Create buttons, forms, navigation bars, and modals.  
* Design application status badges:  
  * Pending  
  * Approved  
  * Rejected  
  * Completed  
* Provide clear visual feedback for loading, success, and error states.

### **C. JavaScript ES6+ – Website Functionality**

**DOM Manipulation**

* Dynamically render pet cards.  
* Display product listings.  
* Update search and filter results.  
* Display modals and confirmation messages.  
* Show application status tables.  
* Handle form submissions and validation feedback.

**Fetch API and Async/Await**

* Send requests to the Express REST API.  
* Retrieve pet and product information.  
* Submit adoption applications.  
* Update application status.  
* Handle authentication requests.  
* Display loading and error states.

**Client-Side State and Navigation**

* Manage search parameters such as pet type, breed, and age.  
* Manage form data and request payloads.  
* Handle user authentication state.  
* Manage cart items and application views.  
* Protect the user interface according to account roles.

Authentication tokens should use an appropriate secure design. If cookies are used, consider HTTP-only, Secure, and SameSite settings. If localStorage is used, document its security trade-offs.

### **D. Frontend Pages**

**Public Pages**

* Homepage  
* Pet Listing  
* Pet Details  
* Pet Shop  
* Product Details  
* Pet Care  
* Pet Hospital Partners  
* Login  
* Registration

**Registered User Pages**

* User Profile  
* Adoption Application  
* My Applications  
* Shopping Cart  
* Checkout  
* My Orders

**Administrator Pages**

* Admin Dashboard  
* Pet Management  
* Adoption Application Management  
* Product Management  
* Order Management  
* Hospital Management  
* User Management

### **Expected Deliverables**

* Responsive website interface.  
* Functional forms and navigation.  
* Dynamic pet and product listings.  
* Frontend and backend API integration.  
* Adopter and administrator interfaces.

---

## **3.2 Backend Development**

**Main responsibility:** Develop the server, REST APIs, authentication, database, and business logic.

### **Technologies**

| Technology | Purpose |
| ----- | ----- |
| Node.js | JavaScript server runtime |
| Express.js | REST API framework |
| MySQL | Relational database |
| mysql2 | MySQL database connection |
| JWT | Authentication tokens |
| bcrypt | Password hashing |
| REST API | Frontend and backend communication |
| Postman | API testing and quality assurance |
| dotenv | Environment variable management |

### **A. Node.js**

* Run the backend application.  
* Handle incoming requests.  
* Process concurrent I/O operations.  
* Connect application services to the database.

### **B. Express.js**

* Create RESTful API routes.  
* Organize controllers and services.  
* Configure middleware.  
* Parse JSON request bodies.  
* Configure CORS.  
* Protect authenticated routes.  
* Handle errors centrally.

### **C. MySQL Database**

The database stores structured project information and uses relational relationships and foreign keys.

| Table | Purpose |
| ----- | ----- |
|  |  |
| `users` | Adopter and administrator accounts |
| `pets` | Pet profiles and adoption status |
| `adoption_applications` | Adoption requests and applicant information |
| `categories` | Pet shop product categories |
| `products` | Product information and stock |
| `cart_items` | Shopping cart records |
| `orders` | Customer orders |
| `order_items` | Products included in orders |
| `hospitals` | Veterinary hospital information |
| `favorites` | Users' favorite pets |

### **D. Authentication and Authorization**

* User registration.  
* User login.  
* Password hashing using bcrypt.  
* JWT authentication.  
* Role-based access control.  
* Protected administrator routes.  
* User profile management.

### **E. Pet Adoption Management**

* Create and retrieve pet records.  
* Update pet information.  
* Search and filter pets.  
* Manage pet availability.  
* Submit adoption applications.  
* Retrieve applications.  
* Approve or reject applications.  
* Update application status.  
* Prevent applications for unavailable pets.

### **F. Pet Shop Management**

* Create product categories.  
* Add, edit, and remove products.  
* Retrieve product information.  
* Manage product stock.  
* Manage shopping cart records.  
* Create and retrieve orders.  
* Update order status.

### **G. Pet Hospital Management**

* Add hospital information.  
* Update hospital profiles.  
* Retrieve hospital listings.  
* Search hospitals by location.  
* Manage hospital partnership approval.

### **H. API Testing with Postman**

* Test API endpoints before frontend integration.  
* Validate request and response formats.  
* Test authentication and authorization.  
* Test CORS configuration.  
* Check HTTP status codes.  
* Test invalid inputs and error responses.

Common HTTP status codes:

| Code | Meaning |
| ----- | ----- |
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

### **Expected Deliverables**

* Functional Node.js and Express server.  
* MySQL database and schema.  
* Authentication and authorization.  
* REST APIs.  
* Adoption, Pet Shop, and Pet Care management.  
* Postman testing collection.

---

## **3.3 DevOps Development**

**Main responsibility:** Manage version control, development environments, integration, deployment, and project collaboration.

### **Technologies and Tools**

| Technology | Purpose |
| ----- | ----- |
| Git | Version control |
| GitHub | Code repository and collaboration |
| GitHub Projects | Task and progress management |
| Linux | Server operating system |
| Docker | Application containerization |
| Docker Compose | Multi-container configuration |
| PM2 or systemd | Optional server process management |
| AWS EC2 | Optional cloud hosting |
| Custom Domain / Subdomain | Optional website address |
| HTTPS / TLS | Secure website communication |

### **A. Git and GitHub**

* Create and organize repositories.  
* Manage development branches.  
* Coordinate Frontend and Backend contributions.  
* Create and review Pull Requests.  
* Resolve merge conflicts.  
* Maintain project documentation.  
* Track team contributions.

### **B. GitHub Projects**

* Create tasks for each department.  
* Assign task owners.  
* Track task progress.  
* Organize W52–W1 deliverables.  
* Monitor project deadlines.  
* Coordinate testing and integration.

Suggested task statuses:

* Todo  
* In Progress  
* Review  
* Done

### **C. Linux Server**

* Prepare a Linux development or hosting environment.  
* Install and configure required dependencies.  
* Manage application processes.  
* Inspect application logs.  
* Configure firewall rules.  
* Manage server environment variables.

PM2 or systemd can be used to keep the backend service running, depending on the deployment setup.

### **D. Docker – Environment Consistency**

* Create a Dockerfile for the Node.js backend.  
* Configure Docker Compose if needed.  
* Containerize the backend application.  
* Optionally configure MySQL as a separate container.  
* Manage environment variables.  
* Test the application in a consistent development environment.

### **E. Integration**

* Coordinate frontend and backend API requirements.  
* Verify API communication.  
* Resolve integration problems.  
* Test the complete application.  
* Help all departments work with the same project configuration.

### **F. Cloud Hosting and Deployment (Optional Bonus)**

If time and resources permit, the team may use AWS.

Possible deployment setup:

* AWS EC2 for backend hosting.  
* Managed or hosted MySQL database.  
* Frontend hosting on a suitable web hosting platform.  
* Custom domain or subdomain.  
* DNS configuration.  
* HTTPS/TLS certificate.  
* Server security groups and firewall configuration.

Example website address:

`pets.example.org`

This is an example only. A real domain must be registered and configured by the team.

**Deployment is optional and should be attempted after the core application is working locally.**

### **Expected Deliverables**

* Organized GitHub repositories.  
* Git collaboration workflow.  
* GitHub Projects board.  
* Docker configuration.  
* Linux server setup documentation.  
* Integrated application.  
* Deployment documentation, if hosting is completed.

---

# **4\. Technology Stack Summary**

| Department | Technology | Purpose |
| ----- | ----- | ----- |
| Frontend | HTML5 | Semantic website structure |
| Frontend | CSS3 | Responsive styling |
| Frontend | JavaScript ES6+ | Website functionality |
| Frontend | DOM Manipulation | Dynamic page content |
| Frontend | Fetch API | API communication |
| Frontend | Async/Await | Asynchronous operations |
| Backend | Node.js | Server runtime |
| Backend | Express.js | REST API framework |
| Backend | MySQL | Relational database |
| Backend | mysql2 | Database connection |
| Backend | JWT | Authentication |
| Backend | bcrypt | Password hashing |
| Backend | Postman | API testing |
| DevOps | Git | Version control |
| DevOps | GitHub | Collaboration |
| DevOps | GitHub Projects | Task management |
| DevOps | Linux | Server environment |
| DevOps | Docker | Containerization |
| DevOps | Docker Compose | Container orchestration |
| DevOps | AWS EC2 | Optional cloud hosting |
| DevOps | Domain and HTTPS | Optional deployment configuration |

---

# **5\. System Architecture**

```
                    PAWHOME PLATFORM
                           |
              +------------+------------+
              |                         |
           FRONTEND                   USERS
        HTML / CSS / JS       Visitor / Adopter
              |               Administrator
              |
          Fetch API
              |
          REST API
              |
       BACKEND SERVER
        Node.js / Express
              |
       +------+------+----------------+
       |             |                |
   Pet Adoption   Pet Shop         Pet Care
   Management     Management       Management
       |             |                |
       +-------------+----------------+
                     |
                MySQL Database
                     |
             Project Information

                DEVOPS
         Git / GitHub / Linux
           Docker / Deployment
                     |
             Optional AWS Cloud
```

### **System Workflow**

1. Users interact with PawHome through the frontend.  
2. JavaScript sends requests using Fetch API.  
3. Express receives and validates requests.  
4. Authentication middleware checks protected requests.  
5. Backend services communicate with MySQL.  
6. The backend returns JSON responses.  
7. The frontend updates the interface dynamically.  
8. DevOps supports integration, testing, and deployment.

---

# **6\. Project Structure**

```
pawhome/
│
├── frontend/
│   ├── index.html
│   ├── pages/
│   ├── admin/
│   ├── css/
│   ├── js/
│   │   ├── config.js
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── pets.js
│   │   ├── adoption.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── hospitals.js
│   └── assets/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
│
├── devops/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── deployment/
│   └── documentation/
│
├── docs/
│   ├── proposal.md
│   ├── database-design.md
│   ├── api-documentation.md
│   └── user-guide.md
│
├── .gitignore
└── README.md
```

---

# **7\. Installation and Setup**

### **Requirements**

* Node.js 18 or newer.  
* npm.  
* MySQL 8 or newer.  
* Git.  
* VS Code.  
* Postman.  
* Docker (if using containers).

### **Step 1: Clone the Repository**

```
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd pawhome
```

### **Step 2: Install Backend Dependencies**

```
cd backend
npm install
```

### **Step 3: Create MySQL Database**

```
CREATE DATABASE pawhome_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### **Step 4: Configure Environment Variables**

Create `.env` inside the backend directory.

```
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pawhome_db

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=8h

CORS_ORIGIN=http://localhost:5500
```

Never commit `.env` or real passwords to GitHub.

### **Step 5: Import Database Schema**

Import:

`backend/database/schema.sql`

### **Step 6: Start Backend**

```
npm run dev
```

### **Step 7: Run Frontend**

Open the frontend `index.html` using VS Code Live Server.

Example API configuration:

```
export const API_BASE_URL = "http://localhost:5000/api";
```

The exact commands and configuration must match the team's actual implementation.

---

# **8\. API Overview**

**Proposed Base URL:**

`http://localhost:5000/api`

| Method | Route | Purpose | Access |
| ----- | ----- | ----- | ----- |
| POST | `/auth/register` | Register account | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get current user | Authenticated |
| GET | `/pets` | Browse pets | Public |
| GET | `/pets/:id` | View pet details | Public |
| POST | `/pets` | Add pet | Admin |
| PUT | `/pets/:id` | Update pet | Admin |
| DELETE | `/pets/:id` | Archive pet | Admin |
| POST | `/adoptions` | Submit application | Adopter |
| GET | `/adoptions/my` | View own applications | Adopter |
| GET | `/adoptions` | View all applications | Admin |
| PATCH | `/adoptions/:id/status` | Update application status | Admin |
| GET | `/products` | Browse products | Public |
| GET | `/categories` | Browse categories | Public |
| POST | `/cart/items` | Add cart item | Adopter |
| GET | `/cart` | View cart | Adopter |
| POST | `/orders` | Create order | Adopter |
| GET | `/orders/my` | View own orders | Adopter |
| GET | `/hospitals` | Browse hospitals | Public |
| GET | `/hospitals/:id` | Hospital details | Public |
| POST | `/hospitals` | Add hospital | Admin |
| PUT | `/hospitals/:id` | Update hospital | Admin |

These routes are proposed API contracts. The backend team should finalize them before frontend integration.

---

# **9\. API Testing with Postman**

The backend team should test APIs before connecting them to the frontend.

### **Testing Steps**

1. Open Postman.  
2. Create a collection named `PawHome API`.  
3. Configure the API base URL.  
4. Test user registration and login.  
5. Save the returned token in a Postman variable.  
6. Add the token to protected requests.

Authorization format:

```
Authorization: Bearer <token>
```

### **Suggested Test Flow**

```
User registers
      |
User logs in
      |
Browse available pets
      |
View pet details
      |
Submit adoption application
      |
Admin reviews application
      |
Admin updates status
      |
User tracks application
```

Also test invalid input, missing tokens, insufficient permissions, and unavailable records.

---

# **10\. GitHub Collaboration Workflow**

### **Suggested Branches**

| Branch | Department |
| ----- | ----- |
| `main` | Stable project |
| `frontend` | Frontend |
| `backend` | Backend |
| `devops` | DevOps |

### **Git Workflow**

```
git pull origin main

git checkout -b feature/your-feature

git add .

git commit -m "Add your feature"

git push origin feature/your-feature
```

Create a Pull Request before merging changes into `main`.

### **Team Rules**

1. Every task must have an owner.  
2. Update GitHub Projects regularly.  
3. Commit code regularly.  
4. Do not push unfinished code directly to `main`.  
5. Agree on API contracts before integration.  
6. Review Pull Requests.  
7. Test features before marking them Done.  
8. Keep project documentation updated.

---

# **11\. Project Timeline**

| Period | Activities |
| ----- | ----- |
| W52 | Research, survey, proposal, UI design, database planning |
| W53 | Frontend pages, backend APIs, database, authentication |
| W1 | Adoption system, Pet Shop, Pet Care, integration, testing, presentation |

---

# **12\. Testing and Quality Assurance**

### **Frontend**

* Page navigation.  
* Responsive layouts.  
* Form validation.  
* Search and filtering.  
* API integration.  
* Loading and error states.

### **Backend**

* Authentication.  
* Authorization.  
* Database operations.  
* Pet management.  
* Adoption applications.  
* Product and order management.  
* Hospital management.  
* Input validation and error handling.

### **DevOps**

* GitHub branch workflow.  
* Pull Request review.  
* Environment configuration.  
* Docker configuration.  
* Frontend/backend integration.  
* Deployment testing, if implemented.

---

# **13\. Future Improvements**

* Hospital partner accounts.  
* Veterinary appointment booking.  
* Online payment integration.  
* Delivery management.  
* Email and in-app notifications.  
* Advanced pet search.  
* Pet adoption recommendations.  
* Mobile application.

---

# **14\. Team Members**

**Project:** PawHome – Pet Adoption & Care Platform  
**Program:** WEP & SNAC Generation 2027  
**Class:** C  
**Group:** C4Team

| Member | Role |
| :---- | :---- |
| Sreymai LOEURN | Team lead, DevOps |
| Orn EA | Back-end developer |
| Kanha CHHORM | Front-end developer |

**Follow-up Teacher:** Mengheang PHO

---

# **❤️ Our Mission**

We believe every pet deserves a safe and loving home.

PawHome uses technology to connect homeless pets with responsible adopters, support pet owners, and promote better animal welfare.

**PawHome – Every Paw Deserves a Loving Home.** 🐾

