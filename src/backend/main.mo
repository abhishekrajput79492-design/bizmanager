import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  type Service = {
    id : Nat;
    name : Text;
    description : Text;
    category : Text;
    fee : Nat;
    documentsRequired : [Text];
    isActive : Bool;
  };

  type ServiceRequest = {
    id : Nat;
    citizenName : Text;
    contactNumber : Text;
    serviceId : Nat;
    serviceName : Text;
    description : Text;
    status : Text; // "Pending", "InProgress", "Completed", "Rejected"
    createdAt : Int;
    remarks : Text;
  };

  type Appointment = {
    id : Nat;
    citizenName : Text;
    contactNumber : Text;
    serviceId : Nat;
    serviceName : Text;
    date : Text;
    timeSlot : Text;
    status : Text; // "Scheduled", "Completed", "Cancelled"
    createdAt : Int;
  };

  type Notice = {
    id : Nat;
    title : Text;
    content : Text;
    postedAt : Int;
    isActive : Bool;
  };

  type Stats = {
    pendingRequests : Nat;
    inProgressRequests : Nat;
    completedRequests : Nat;
    rejectedRequests : Nat;
    scheduledAppointments : Nat;
    completedAppointments : Nat;
    cancelledAppointments : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  var nextServiceId = 1;
  var nextRequestId = 1;
  var nextAppointmentId = 1;
  var nextNoticeId = 1;

  let services = Map.empty<Nat, Service>();
  let requests = Map.empty<Nat, ServiceRequest>();
  let appointments = Map.empty<Nat, Appointment>();
  let notices = Map.empty<Nat, Notice>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // ==============================
  // Authorization
  // ==============================
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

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
  // Service Operations
  // ==============================
  public query ({ caller }) func getServices() : async [Service] {
    // Public access - anyone can view services
    services.values().toArray();
  };

  public shared ({ caller }) func addService(name : Text, description : Text, category : Text, fee : Nat, documents : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add services");
    };

    let service : Service = {
      id = nextServiceId;
      name;
      description;
      category;
      fee;
      documentsRequired = documents;
      isActive = true;
    };

    services.add(nextServiceId, service);
    nextServiceId += 1;
  };

  public shared ({ caller }) func updateService(id : Nat, name : Text, description : Text, category : Text, fee : Nat, documents : [Text], isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update services");
    };

    switch (services.get(id)) {
      case (null) { Runtime.trap("Service not found") };
      case (?_existing) {
        let service : Service = {
          id;
          name;
          description;
          category;
          fee;
          documentsRequired = documents;
          isActive;
        };
        services.add(id, service);
      };
    };
  };

  // ==============================
  // Service Request Operations
  // ==============================
  public shared ({ caller }) func submitServiceRequest(citizenName : Text, contactNumber : Text, serviceId : Nat, description : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit service requests");
    };

    switch (services.get(serviceId)) {
      case (null) { Runtime.trap("Invalid service ID") };
      case (?service) {
        let request : ServiceRequest = {
          id = nextRequestId;
          citizenName;
          contactNumber;
          serviceId;
          serviceName = service.name;
          description;
          status = "Pending";
          createdAt = Time.now();
          remarks = "";
        };

        requests.add(nextRequestId, request);
        nextRequestId += 1;
      };
    };
  };

  public query ({ caller }) func getAllServiceRequests() : async [ServiceRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all service requests");
    };
    requests.values().toArray();
  };

  public shared ({ caller }) func updateServiceRequestStatus(id : Nat, status : Text, remarks : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update request statuses");
    };

    switch (requests.get(id)) {
      case (null) { Runtime.trap("Request not found") };
      case (?request) {
        let updated : ServiceRequest = {
          request with
          status;
          remarks;
        };
        requests.add(id, updated);
      };
    };
  };

  // ==============================
  // Appointment Operations
  // ==============================
  public shared ({ caller }) func bookAppointment(citizenName : Text, contactNumber : Text, serviceId : Nat, date : Text, timeSlot : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can book appointments");
    };

    switch (services.get(serviceId)) {
      case (null) { Runtime.trap("Invalid service ID") };
      case (?service) {
        let appointment : Appointment = {
          id = nextAppointmentId;
          citizenName;
          contactNumber;
          serviceId;
          serviceName = service.name;
          date;
          timeSlot;
          status = "Scheduled";
          createdAt = Time.now();
        };

        appointments.add(nextAppointmentId, appointment);
        nextAppointmentId += 1;
      };
    };
  };

  public query ({ caller }) func getAllAppointments() : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all appointments");
    };
    appointments.values().toArray();
  };

  public shared ({ caller }) func updateAppointmentStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update appointment statuses");
    };

    switch (appointments.get(id)) {
      case (null) { Runtime.trap("Appointment not found") };
      case (?appointment) {
        let updated : Appointment = {
          appointment with status
        };
        appointments.add(id, updated);
      };
    };
  };

  // ==============================
  // Notice Operations
  // ==============================
  public shared ({ caller }) func addNotice(title : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add notices");
    };

    let notice : Notice = {
      id = nextNoticeId;
      title;
      content;
      postedAt = Time.now();
      isActive = true;
    };

    notices.add(nextNoticeId, notice);
    nextNoticeId += 1;
  };

  public query ({ caller }) func getAllNotices() : async [Notice] {
    // Public access - anyone can view notices
    notices.values().toArray();
  };

  public shared ({ caller }) func toggleNotice(id : Nat, isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle notices");
    };

    switch (notices.get(id)) {
      case (null) { Runtime.trap("Notice not found") };
      case (?notice) {
        let updated : Notice = {
          notice with isActive
        };
        notices.add(id, updated);
      };
    };
  };

  // ==============================
  // Statistics
  // ==============================
  public query ({ caller }) func getStats() : async Stats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view statistics");
    };

    let allRequests : [ServiceRequest] = requests.values().toArray();
    let allAppointments : [Appointment] = appointments.values().toArray();

    let pendingRequests = allRequests.filter(func(r) { r.status == "Pending" }).size();
    let inProgressRequests = allRequests.filter(func(r) { r.status == "InProgress" }).size();
    let completedRequests = allRequests.filter(func(r) { r.status == "Completed" }).size();
    let rejectedRequests = allRequests.filter(func(r) { r.status == "Rejected" }).size();

    let scheduledAppointments = allAppointments.filter(func(a) { a.status == "Scheduled" }).size();
    let completedAppointments = allAppointments.filter(func(a) { a.status == "Completed" }).size();
    let cancelledAppointments = allAppointments.filter(func(a) { a.status == "Cancelled" }).size();

    {
      pendingRequests;
      inProgressRequests;
      completedRequests;
      rejectedRequests;
      scheduledAppointments;
      completedAppointments;
      cancelledAppointments;
    };
  };
};
