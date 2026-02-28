import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module DashboardStats {
    public func compare(a : DashboardStats, b : DashboardStats) : Order.Order {
      Text.compare(a.totalRevenue.toText(), b.totalRevenue.toText());
    };
  };

  type Customer = {
    id : Nat;
    name : Text;
    email : Text;
    phone : Text;
    company : Text;
    createdAt : Int; // timestamp
  };

  module Customer {
    public func compare(a : Customer, b : Customer) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type Invoice = {
    id : Nat;
    title : Text;
    customerId : Nat;
    amount : Float;
    status : Text; // "paid" or "unpaid"
    dueDate : Text;
    createdAt : Int; // timestamp
  };

  module Invoice {
    public func compare(a : Invoice, b : Invoice) : Order.Order {
      switch (Text.compare(a.status, b.status)) {
        case (#equal) { Float.compare(a.amount, b.amount) };
        case (order) { order };
      };
    };

    public func compareByStatus(a : Invoice, b : Invoice) : Order.Order {
      Text.compare(a.status, b.status);
    };
  };

  type Task = {
    id : Nat;
    title : Text;
    description : Text;
    status : Text; // "todo", "in-progress", "done"
    priority : Text; // "low", "medium", "high"
    dueDate : Text;
    createdAt : Int; // timestamp
  };

  module Task {
    public func compare(a : Task, b : Task) : Order.Order {
      Text.compare(a.priority, b.priority);
    };

    public func compareByStatus(a : Task, b : Task) : Order.Order {
      Text.compare(a.status, b.status);
    };
  };

  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    category : Text;
    createdAt : Int; // timestamp
  };

  module Product {
    public func compare(a : Product, b : Product) : Order.Order {
      Text.compare(a.category, b.category);
    };
  };

  type DashboardStats = {
    totalRevenue : Float;
    totalCustomers : Nat;
    openTasks : Nat;
    pendingInvoices : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  var nextCustomerId = 1;
  var nextInvoiceId = 1;
  var nextTaskId = 1;
  var nextProductId = 1;

  let customers = Map.empty<Nat, Customer>();
  let invoices = Map.empty<Nat, Invoice>();
  let tasks = Map.empty<Nat, Task>();
  let products = Map.empty<Nat, Product>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // ==============================
  // Authorization
  // ==============================
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ==============================
  // User Profile Management
  // ==============================
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ==============================
  // Customer Management
  // ==============================
  public shared ({ caller }) func createCustomer(name : Text, email : Text, phone : Text, company : Text) : async Customer {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create customers");
    };

    let customer : Customer = {
      id = nextCustomerId;
      name;
      email;
      phone;
      company;
      createdAt = Time.now();
    };

    customers.add(nextCustomerId, customer);
    nextCustomerId += 1;
    customer;
  };

  public query ({ caller }) func getCustomer(id : Nat) : async Customer {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view customers");
    };

    switch (customers.get(id)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?customer) { customer };
    };
  };

  public shared ({ caller }) func updateCustomer(id : Nat, name : Text, email : Text, phone : Text, company : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update customers");
    };

    switch (customers.get(id)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?existing) {
        let updated : Customer = {
          id = existing.id;
          name;
          email;
          phone;
          company;
          createdAt = existing.createdAt;
        };
        customers.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete customers");
    };

    if (not customers.containsKey(id)) {
      Runtime.trap("Customer not found");
    };
    customers.remove(id);
  };

  public query ({ caller }) func listCustomers() : async [Customer] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list customers");
    };

    customers.values().toArray().sort();
  };

  // ==============================
  // Invoice Management
  // ==============================
  public shared ({ caller }) func createInvoice(title : Text, customerId : Nat, amount : Float, dueDate : Text) : async Invoice {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create invoices");
    };

    if (not customers.containsKey(customerId)) {
      Runtime.trap("Invalid customerId");
    };

    let invoice : Invoice = {
      id = nextInvoiceId;
      title;
      customerId;
      amount;
      status = "unpaid";
      dueDate;
      createdAt = Time.now();
    };

    invoices.add(nextInvoiceId, invoice);
    nextInvoiceId += 1;
    invoice;
  };

  public query ({ caller }) func getInvoice(id : Nat) : async Invoice {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };

    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) { invoice };
    };
  };

  public shared ({ caller }) func updateInvoice(id : Nat, title : Text, customerId : Nat, amount : Float, dueDate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update invoices");
    };

    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existing) {
        let updated : Invoice = {
          id = existing.id;
          title;
          customerId;
          amount;
          status = existing.status;
          dueDate;
          createdAt = existing.createdAt;
        };
        invoices.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteInvoice(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete invoices");
    };

    if (not invoices.containsKey(id)) {
      Runtime.trap("Invoice not found");
    };
    invoices.remove(id);
  };

  public query ({ caller }) func listInvoices() : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list invoices");
    };

    invoices.values().toArray();
  };

  public shared ({ caller }) func markInvoicePaid(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark invoices as paid");
    };

    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?existing) {
        let updated : Invoice = {
          id = existing.id;
          title = existing.title;
          customerId = existing.customerId;
          amount = existing.amount;
          status = "paid";
          dueDate = existing.dueDate;
          createdAt = existing.createdAt;
        };
        invoices.add(id, updated);
      };
    };
  };

  // ==============================
  // Task Management
  // ==============================
  public shared ({ caller }) func createTask(title : Text, description : Text, priority : Text, dueDate : Text) : async Task {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create tasks");
    };

    let task : Task = {
      id = nextTaskId;
      title;
      description;
      status = "todo";
      priority;
      dueDate;
      createdAt = Time.now();
    };

    tasks.add(nextTaskId, task);
    nextTaskId += 1;
    task;
  };

  public query ({ caller }) func getTask(id : Nat) : async Task {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tasks");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) { task };
    };
  };

  public shared ({ caller }) func updateTask(id : Nat, title : Text, description : Text, priority : Text, dueDate : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update tasks");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?existing) {
        let updated : Task = {
          id = existing.id;
          title;
          description;
          status = existing.status;
          priority;
          dueDate;
          createdAt = existing.createdAt;
        };
        tasks.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete tasks");
    };

    if (not tasks.containsKey(id)) {
      Runtime.trap("Task not found");
    };
    tasks.remove(id);
  };

  public query ({ caller }) func listTasks() : async [Task] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list tasks");
    };

    tasks.values().toArray().sort();
  };

  public shared ({ caller }) func updateTaskStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update task status");
    };

    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?existing) {
        let updated : Task = {
          id = existing.id;
          title = existing.title;
          description = existing.description;
          status;
          priority = existing.priority;
          dueDate = existing.dueDate;
          createdAt = existing.createdAt;
        };
        tasks.add(id, updated);
      };
    };
  };

  // ==============================
  // Product/Service Management
  // ==============================
  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Float, category : Text) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      description;
      price;
      category;
      createdAt = Time.now();
    };

    products.add(nextProductId, product);
    nextProductId += 1;
    product;
  };

  public query ({ caller }) func getProduct(id : Nat) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public shared ({ caller }) func updateProduct(id : Nat, name : Text, description : Text, price : Float, category : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        let updated : Product = {
          id = existing.id;
          name;
          description;
          price;
          category;
          createdAt = existing.createdAt;
        };
        products.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete products");
    };

    if (not products.containsKey(id)) {
      Runtime.trap("Product not found");
    };
    products.remove(id);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list products");
    };

    products.values().toArray().sort();
  };

  // ==============================
  // Dashboard Stats
  // ==============================
  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard stats");
    };

    var totalRevenue : Float = 0.0;
    var openTasks : Nat = 0;
    var pendingInvoices : Nat = 0;

    for (invoice in invoices.values()) {
      if (invoice.status == "paid") {
        totalRevenue += invoice.amount;
      } else {
        pendingInvoices += 1;
      };
    };

    for (task in tasks.values()) {
      if (task.status != "done") {
        openTasks += 1;
      };
    };

    let totalCustomers = customers.size();

    {
      totalRevenue;
      totalCustomers;
      openTasks;
      pendingInvoices;
    };
  };
};
