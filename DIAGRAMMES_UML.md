# 📊 DIAGRAMMES UML - TASKMASTER

## Projet de Fin d'Études - EMSI 2025

---

## 1. DIAGRAMME DE CAS D'UTILISATION

### Acteurs
- **Utilisateur** : Utilisateur standard de l'application
- **Administrateur (ROOT)** : Utilisateur avec tous les droits

### Cas d'utilisation

```
┌─────────────────────────────────────────────────────────────┐
│                    SYSTÈME TASKMASTER                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                 AUTHENTIFICATION                    │    │
│  │  • S'inscrire                                       │    │
│  │  • Se connecter                                     │    │
│  │  • Se déconnecter                                   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              GESTION DES TÂCHES                     │    │
│  │  • Créer une tâche                                  │    │
│  │  • Consulter les tâches                             │    │
│  │  • Modifier une tâche                               │    │
│  │  • Supprimer une tâche                              │    │
│  │  • Marquer comme terminée/non terminée              │    │
│  │  • Filtrer les tâches (Toutes/À faire/Terminées)    │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              CATÉGORISATION                         │    │
│  │  • Assigner une catégorie                           │    │
│  │  • Définir une priorité                             │    │
│  │  • Filtrer par catégorie                            │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              STATISTIQUES                           │    │
│  │  • Voir statistiques personnelles                   │    │
│  │  • Consulter taux de complétion                     │    │
│  │  • Voir répartition par catégorie                   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              PRÉFÉRENCES                            │    │
│  │  • Changer le thème (Clair/Sombre)                  │    │
│  │  • Modifier les paramètres                          │    │
│  │  • Gérer les notifications                          │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         SYNCHRONISATION (avec Backend)              │    │
│  │  • Synchroniser avec le serveur                     │    │
│  │  • Mode hors-ligne (AsyncStorage)                   │    │
│  │  • Résolution des conflits                          │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Utilisateur ──────> Tous les cas d'utilisation
Administrateur ──> Tous les cas d'utilisation + Droits étendus
```

### Description détaillée

#### UC1: S'inscrire
- **Acteur** : Utilisateur
- **Précondition** : L'utilisateur n'a pas de compte
- **Postcondition** : Compte créé et stocké
- **Scénario principal** :
  1. L'utilisateur saisit email, username et mot de passe
  2. Le système valide les données
  3. Le système crée le compte
  4. Le système confirme la création

#### UC2: Se connecter
- **Acteur** : Utilisateur
- **Précondition** : L'utilisateur a un compte
- **Postcondition** : Utilisateur authentifié
- **Scénario principal** :
  1. L'utilisateur saisit email et mot de passe
  2. Le système vérifie les identifiants
  3. Le système authentifie l'utilisateur
  4. Le système redirige vers l'écran principal

#### UC3: Créer une tâche
- **Acteur** : Utilisateur
- **Précondition** : Utilisateur connecté
- **Postcondition** : Tâche créée
- **Scénario principal** :
  1. L'utilisateur accède au formulaire
  2. L'utilisateur saisit titre, description
  3. L'utilisateur choisit catégorie et priorité
  4. Le système valide et enregistre la tâche

#### UC4: Consulter les tâches
- **Acteur** : Utilisateur
- **Précondition** : Utilisateur connecté
- **Postcondition** : Liste affichée
- **Scénario principal** :
  1. L'utilisateur accède à l'écran d'accueil
  2. Le système récupère les tâches
  3. Le système affiche la liste filtrée

#### UC5: Modifier une tâche
- **Acteur** : Utilisateur
- **Précondition** : Tâche existe
- **Postcondition** : Tâche mise à jour
- **Scénario principal** :
  1. L'utilisateur sélectionne une tâche
  2. L'utilisateur modifie les champs
  3. Le système enregistre les modifications

#### UC6: Supprimer une tâche
- **Acteur** : Utilisateur/Administrateur
- **Précondition** : Tâche existe et permissions suffisantes
- **Postcondition** : Tâche supprimée
- **Scénario principal** :
  1. L'utilisateur sélectionne supprimer
  2. Le système demande confirmation
  3. Le système supprime la tâche

---

## 2. DIAGRAMME DE CLASSES

```
┌──────────────────────────────────────────────────────────────┐
│                     DIAGRAMME DE CLASSES                      │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────────┐
│       User              │
├─────────────────────────┤
│ - id: string            │
│ - email: string         │
│ - username: string      │
│ - password: string      │
│ - role: string          │
│ - createdAt: Date       │
├─────────────────────────┤
│ + login()               │
│ + logout()              │
│ + signup()              │
│ + canDelete(): boolean  │
│ + canEdit(): boolean    │
└─────────────────────────┘
           │
           │ 1
           │
           │ owns
           │
           │ *
           ▼
┌─────────────────────────┐
│       Task              │
├─────────────────────────┤
│ - id: string            │
│ - userId: string        │
│ - title: string         │
│ - description: string   │
│ - category: string      │
│ - priority: string      │
│ - completed: boolean    │
│ - createdAt: Date       │
│ - updatedAt: Date       │
│ - syncStatus: string    │
├─────────────────────────┤
│ + create()              │
│ + update()              │
│ + delete()              │
│ + toggleComplete()      │
│ + syncWithServer()      │
└─────────────────────────┘
           │
           │ uses
           │
           ▼
┌─────────────────────────┐
│     Category            │
├─────────────────────────┤
│ - name: string          │
│ - color: string         │
│ - icon: string          │
├─────────────────────────┤
│ + getColor(): string    │
└─────────────────────────┘

┌─────────────────────────┐
│     Priority            │
├─────────────────────────┤
│ - level: string         │
│ - color: string         │
│ - icon: string          │
├─────────────────────────┤
│ + getColor(): string    │
│ + getIcon(): string     │
└─────────────────────────┘


┌─────────────────────────┐
│   AuthContext           │
├─────────────────────────┤
│ - user: User            │
│ - isAuthenticated: bool │
├─────────────────────────┤
│ + login(email, pwd)     │
│ + logout()              │
│ + signup(data)          │
│ + canDelete(): boolean  │
│ + canEdit(): boolean    │
└─────────────────────────┘


┌─────────────────────────┐
│   TaskContext           │
├─────────────────────────┤
│ - tasks: Task[]         │
│ - loading: boolean      │
│ - filter: string        │
│ - syncStatus: object    │
├─────────────────────────┤
│ + addTask(task)         │
│ + updateTask(id, data)  │
│ + deleteTask(id)        │
│ + toggleTaskCompletion()│
│ + getFilteredTasks()    │
│ + getStats()            │
│ + syncNow()             │
│ + refreshTasks()        │
└─────────────────────────┘


┌─────────────────────────┐
│  PreferencesContext     │
├─────────────────────────┤
│ - themeMode: string     │
│ - isDarkMode: boolean   │
│ - language: string      │
│ - colors: object        │
├─────────────────────────┤
│ + toggleTheme()         │
│ + updateThemeMode(mode) │
│ + updateLanguage(lang)  │
│ + getThemeColors()      │
└─────────────────────────┘


┌─────────────────────────┐
│   ApiService            │
├─────────────────────────┤
│ - baseURL: string       │
│ - timeout: number       │
├─────────────────────────┤
│ + login(credentials)    │
│ + signup(userData)      │
│ + getTasks()            │
│ + createTask(task)      │
│ + updateTask(id, data)  │
│ + deleteTask(id)        │
│ + syncTasks()           │
└─────────────────────────┘


┌─────────────────────────┐
│   StorageService        │
├─────────────────────────┤
│ - storageKey: string    │
├─────────────────────────┤
│ + saveTasks(tasks)      │
│ + loadTasks()           │
│ + saveUser(user)        │
│ + loadUser()            │
│ + savePreferences(prefs)│
│ + loadPreferences()     │
│ + clearStorage()        │
└─────────────────────────┘


Relations:
- User "1" ──< "0..*" Task : owns
- Task "1" ──> "1" Category : has
- Task "1" ──> "1" Priority : has
- AuthContext "1" ──> "1" User : manages
- TaskContext "1" ──> "0..*" Task : manages
- TaskContext "1" ──> "1" ApiService : uses
- TaskContext "1" ──> "1" StorageService : uses
- PreferencesContext "1" ──> "1" StorageService : uses
```

### Description des classes principales

#### User
Représente un utilisateur de l'application avec ses informations d'authentification et son rôle.

#### Task
Entité principale représentant une tâche avec toutes ses propriétés (titre, description, catégorie, priorité, statut).

#### AuthContext
Contexte React gérant l'authentification et les permissions utilisateur.

#### TaskContext
Contexte React gérant toutes les opérations CRUD sur les tâches et la synchronisation.

#### PreferencesContext
Contexte React gérant les préférences utilisateur (thème, langue).

#### ApiService
Service gérant toutes les communications avec le backend.

#### StorageService
Service gérant la persistance locale avec AsyncStorage.

---

## 3. DIAGRAMMES DE SÉQUENCE

### 3.1 Séquence: Connexion utilisateur

```
Utilisateur    LoginScreen    AuthContext    ApiService    Backend    StorageService
    │               │              │             │            │              │
    │─ Saisit email─>│              │             │            │              │
    │─ Saisit pwd──>│              │             │            │              │
    │─ Clique login─>│              │             │            │              │
    │               │─ login() ───>│             │            │              │
    │               │              │─ validate ─>│            │              │
    │               │              │             │─ POST /api/│              │
    │               │              │             │   auth/login│              │
    │               │              │             │            │─ Verify user─>│
    │               │              │             │            │<─ User data──│
    │               │              │             │<─ 200 OK──│              │
    │               │              │<─ User data─│            │              │
    │               │              │─ saveUser()────────────>│              │
    │               │              │             │            │─ AsyncStorage─>│
    │               │              │             │            │<─ Saved ─────│
    │               │<─ Success ──│             │            │              │
    │<─ Navigate to Home Screen ──│             │            │              │
    │               │              │             │            │              │
```

### 3.2 Séquence: Créer une tâche

```
Utilisateur   AddTaskScreen   TaskContext   ApiService   Backend   StorageService
    │              │              │            │           │            │
    │─ Saisit titre>│              │            │           │            │
    │─ Choisit cat─>│              │            │           │            │
    │─ Choisit prio>│              │            │           │            │
    │─ Clique save─>│              │            │           │            │
    │              │─ validate ───>│            │           │            │
    │              │─ addTask() ──>│            │           │            │
    │              │              │─ generate ID│           │            │
    │              │              │─ create()──>│           │            │
    │              │              │            │─ POST /api│            │
    │              │              │            │   /tasks  │            │
    │              │              │            │           │─ Insert DB─>│
    │              │              │            │           │<─ Task ID──│
    │              │              │            │<─ 201 ───│            │
    │              │              │<─ Task ────│           │            │
    │              │              │─ saveTasks()────────>│            │
    │              │              │            │           │─ AsyncStorage>│
    │              │              │            │           │<─ Saved ──│
    │              │<─ Success ───│            │           │            │
    │<─ Alert + Navigate Home ────│            │           │            │
    │              │              │            │           │            │
```

### 3.3 Séquence: Consulter et filtrer les tâches

```
Utilisateur    HomeScreen    TaskContext    StorageService    ApiService    Backend
    │              │              │                │               │           │
    │─ Ouvre app ──>│              │                │               │           │
    │              │─ useEffect()─>│                │               │           │
    │              │              │─ loadTasks()──>│               │           │
    │              │              │                │─ AsyncStorage─>│           │
    │              │              │<─ Local tasks──│               │           │
    │              │              │─ refreshTasks()────────────>│               │
    │              │              │                │               │─ GET /tasks│
    │              │              │                │               │           │─ Query DB
    │              │              │                │               │<─ Tasks[]─│
    │              │              │<─ Server tasks─────────────────│           │
    │              │              │─ merge + resolve conflicts ───>│           │
    │              │              │─ saveTasks()──>│               │           │
    │              │<─ Tasks[] ───│                │               │           │
    │<─ Display list───────────────│                │               │           │
    │              │              │                │               │           │
    │─ Select filter (pending) ───>│                │               │           │
    │              │─ setFilter() >│                │               │           │
    │              │              │─ getFilteredTasks()            │           │
    │              │<─ Filtered[]─│                │               │           │
    │<─ Update display─────────────│                │               │           │
    │              │              │                │               │           │
```

### 3.4 Séquence: Marquer une tâche comme terminée

```
Utilisateur    TaskItem    TaskContext    ApiService    Backend    StorageService
    │             │            │             │            │              │
    │─ Tap checkbox>│            │             │            │              │
    │             │─ onToggle()─>│             │            │              │
    │             │            │─ Animation ─>│            │              │
    │             │            │─ toggle() ──>│            │              │
    │             │            │             │─ PUT /api/ │              │
    │             │            │             │   tasks/:id│              │
    │             │            │             │            │─ Update DB──>│
    │             │            │             │            │<─ Updated ──│
    │             │            │             │<─ 200 OK ──│              │
    │             │            │<─ Updated ──│            │              │
    │             │            │─ updateLocal()─────────>│              │
    │             │            │             │            │─ AsyncStorage>│
    │             │            │             │            │<─ Saved ────│
    │             │<─ Re-render─│             │            │              │
    │<─ Visual feedback (opacity + line-through)          │              │
    │             │            │             │            │              │
```

### 3.5 Séquence: Changer le thème (Dark Mode)

```
Utilisateur  PreferencesScreen  PreferencesContext  StorageService  All Screens
    │              │                    │                  │              │
    │─ Navigate to Preferences ────────>│                  │              │
    │              │                    │                  │              │
    │─ Toggle switch────────────────────>│                  │              │
    │              │─ toggleTheme() ───>│                  │              │
    │              │                    │─ setIsDarkMode ─>│              │
    │              │                    │─ getThemeColors()│              │
    │              │                    │─ savePrefs() ───>│              │
    │              │                    │                  │─ AsyncStorage│
    │              │                    │                  │<─ Saved ────│
    │              │                    │<─ New colors ────│              │
    │              │<─ Re-render ───────│                  │              │
    │<─ Instant theme change ───────────┤                  │              │
    │              │                    │─ Notify context consumers ─────>│
    │              │                    │                  │              │─ Re-render
    │<─ All screens update instantly ────────────────────────────────────│
    │              │                    │                  │              │
```

### 3.6 Séquence: Synchronisation hors-ligne

```
Utilisateur    HomeScreen    TaskContext    StorageService    ApiService    Backend
    │              │              │                │               │           │
    │─ Mode hors-ligne (pas de réseau) ──────────>│               │           │
    │              │              │                │               │           │
    │─ Crée tâche ─>│              │                │               │           │
    │              │─ addTask() ─>│                │               │           │
    │              │              │─ markUnsynced()│               │           │
    │              │              │─ saveTasks()──>│               │           │
    │              │              │                │─ AsyncStorage─>│           │
    │              │              │<─ Saved ───────│               │           │
    │              │<─ Success ───│                │               │           │
    │<─ Display (syncStatus: unsynced) ────────────│               │           │
    │              │              │                │               │           │
    │─ Connexion restaurée ────────────────────────>│               │           │
    │              │              │                │               │           │
    │─ Tap sync banner────────────>│                │               │           │
    │              │─ syncNow() ─>│                │               │           │
    │              │              │─ getUnsynced()─>│               │           │
    │              │              │─ foreach task ─────────────>│               │
    │              │              │                │               │─ POST /tasks│
    │              │              │                │               │           │─ Insert
    │              │              │                │               │<─ 201 ───│
    │              │              │<─ Synced ──────────────────────│           │
    │              │              │─ updateStatus()>│               │           │
    │              │              │─ saveTasks()──>│               │           │
    │              │<─ Sync done─│                │               │           │
    │<─ Remove sync banner ─────────────────────────│               │           │
    │              │              │                │               │           │
```

---

## 4. ARCHITECTURE TECHNIQUE

### 4.1 Stack Technologique

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React Native)               │
├─────────────────────────────────────────────────────────┤
│  • Expo Framework                                        │
│  • React Navigation (Stack + Tabs)                       │
│  • Context API (State Management)                        │
│  • AsyncStorage (Local Persistence)                      │
│  • Ionicons (Icons)                                      │
│  • Theme System (Light/Dark Mode)                        │
└─────────────────────────────────────────────────────────┘
                         │
                         │ HTTP REST API
                         │
┌─────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js)                     │
├─────────────────────────────────────────────────────────┤
│  • Express.js (Server)                                   │
│  • REST API                                              │
│  • JWT Authentication                                    │
│  • bcrypt (Password Hashing)                             │
│  • CORS Middleware                                       │
└─────────────────────────────────────────────────────────┘
                         │
                         │ SQL Queries
                         │
┌─────────────────────────────────────────────────────────┐
│                   DATABASE (SQL Server)                  │
├─────────────────────────────────────────────────────────┤
│  • Microsoft SQL Server Express                          │
│  • Tables: Users, Tasks                                  │
│  • Windows Authentication                                │
└─────────────────────────────────────────────────────────┘
```

### 4.2 Flux de données

```
User Input → Screen → Context → Service → API → Backend → Database
                        ↑                                      │
                        │                                      │
                        └──────── Response ←───────────────────┘
                        │
                        ↓
                  AsyncStorage (Persistence)
```

---

## 5. MODÈLE CONCEPTUEL DE DONNÉES

### 5.1 Entités et Attributs

#### Table: Users
```sql
CREATE TABLE Users (
    id INT PRIMARY KEY IDENTITY(1,1),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    created_at DATETIME DEFAULT GETDATE()
);
```

#### Table: Tasks
```sql
CREATE TABLE Tasks (
    id INT PRIMARY KEY IDENTITY(1,1),
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    priority VARCHAR(20),
    completed BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
```

### 5.2 Relations

- Un User peut avoir plusieurs Tasks (1:N)
- Une Task appartient à un seul User (N:1)
- Cascade Delete: Si un User est supprimé, toutes ses Tasks sont supprimées

---

## 6. PATTERNS ET PRINCIPES APPLIQUÉS

### Design Patterns:
- **Context Pattern**: Gestion d'état global (AuthContext, TaskContext, PreferencesContext)
- **Provider Pattern**: Encapsulation et distribution de l'état
- **Service Pattern**: Séparation de la logique métier (ApiService, StorageService)
- **Observer Pattern**: Réactivité avec React Hooks (useEffect, useState)
- **Strategy Pattern**: Filtrage dynamique des tâches

### Principes SOLID:
- **Single Responsibility**: Chaque Context/Service a une responsabilité unique
- **Open/Closed**: Extensible via le système de thème
- **Dependency Inversion**: Utilisation de contextes abstraits

### Architecture:
- **Clean Architecture**: Séparation claire entre UI, Logic, et Data
- **Component-Based**: Composants réutilisables (TaskItem, Header, etc.)
- **State Management**: Centralisé via Context API

---

## 7. ENDPOINTS API

### Authentication
```
POST   /api/auth/signup     - Créer un compte
POST   /api/auth/login      - Se connecter
POST   /api/auth/logout     - Se déconnecter
```

### Tasks
```
GET    /api/tasks           - Récupérer toutes les tâches
POST   /api/tasks           - Créer une nouvelle tâche
PUT    /api/tasks/:id       - Modifier une tâche
DELETE /api/tasks/:id       - Supprimer une tâche
```

---

## 8. SCÉNARIOS DE TEST

### Test 1: Inscription et Connexion
1. Ouvrir l'application
2. Cliquer sur "S'inscrire"
3. Saisir email, username, password
4. Valider le formulaire
5. Vérifier la création du compte
6. Se connecter avec les identifiants
7. Vérifier l'accès à l'écran principal

### Test 2: Créer et Gérer une Tâche
1. Se connecter
2. Cliquer sur "Ajouter"
3. Saisir titre et description
4. Choisir catégorie "Travail"
5. Choisir priorité "Haute"
6. Enregistrer
7. Vérifier l'affichage dans la liste
8. Marquer comme terminée
9. Vérifier l'animation de complétion

### Test 3: Dark Mode
1. Se connecter
2. Aller dans Profile
3. Ouvrir Préférences
4. Activer le mode sombre
5. Vérifier le changement instantané
6. Naviguer sur tous les écrans
7. Fermer l'application
8. Rouvrir → Vérifier que le dark mode est persisté

### Test 4: Synchronisation Hors-ligne
1. Se connecter
2. Désactiver le réseau
3. Créer une tâche
4. Vérifier l'indicateur "non synchronisé"
5. Réactiver le réseau
6. Cliquer sur "Synchroniser"
7. Vérifier la synchronisation réussie

---

## 📄 DOCUMENTATION COMPLÉMENTAIRE

Pour plus d'informations, consultez:
- `PREMIUM_UI_COMPLETE.md` - Guide UI/UX complet
- `README.md` - Documentation technique du projet
- `BACKEND_SETUP_GUIDE.md` - Configuration du backend

---

**Projet de Fin d'Études - EMSI 2025**  
**TaskMaster - Application de Gestion de Tâches**
