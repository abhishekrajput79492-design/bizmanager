import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";

module {
  type OldDashboardStats = {
    totalRevenue : Float;
    totalCustomers : Nat;
    openTasks : Nat;
    pendingInvoices : Nat;
  };

  type OldCustomer = {
    id : Nat;
    name : Text;
    email : Text;
    phone : Text;
    company : Text;
    createdAt : Int;
  };

  type OldInvoice = {
    id : Nat;
    title : Text;
    customerId : Nat;
    amount : Float;
    status : Text;
    dueDate : Text;
    createdAt : Int;
  };

  type OldTask = {
    id : Nat;
    title : Text;
    description : Text;
    status : Text;
    priority : Text;
    dueDate : Text;
    createdAt : Int;
  };

  type OldProduct = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    category : Text;
    createdAt : Int;
  };

  type OldActor = {
    nextCustomerId : Nat;
    nextInvoiceId : Nat;
    nextTaskId : Nat;
    nextProductId : Nat;
    customers : Map.Map<Nat, OldCustomer>;
    invoices : Map.Map<Nat, OldInvoice>;
    tasks : Map.Map<Nat, OldTask>;
    products : Map.Map<Nat, OldProduct>;
  };

  type NewService = {
    id : Nat;
    name : Text;
    description : Text;
    category : Text;
    fee : Nat;
    documentsRequired : [Text];
    isActive : Bool;
  };

  type NewServiceRequest = {
    id : Nat;
    citizenName : Text;
    contactNumber : Text;
    serviceId : Nat;
    serviceName : Text;
    description : Text;
    status : Text;
    createdAt : Int;
    remarks : Text;
  };

  type NewAppointment = {
    id : Nat;
    citizenName : Text;
    contactNumber : Text;
    serviceId : Nat;
    serviceName : Text;
    date : Text;
    timeSlot : Text;
    status : Text;
    createdAt : Int;
  };

  type NewNotice = {
    id : Nat;
    title : Text;
    content : Text;
    postedAt : Int;
    isActive : Bool;
  };

  type NewActor = {
    nextServiceId : Nat;
    nextRequestId : Nat;
    nextAppointmentId : Nat;
    nextNoticeId : Nat;
    services : Map.Map<Nat, NewService>;
    requests : Map.Map<Nat, NewServiceRequest>;
    appointments : Map.Map<Nat, NewAppointment>;
    notices : Map.Map<Nat, NewNotice>;
  };

  public func run(old : OldActor) : NewActor {
    let services = Map.singleton<Nat, NewService>(0, {
      id = 0;
      name = "dummy service";
      description = "dummy service";
      category = "dummy";
      fee = 0;
      documentsRequired = [];
      isActive = false;
    });

    {
      services;
      nextServiceId = 1;
      nextRequestId = 1;
      nextAppointmentId = 1;
      nextNoticeId = 1;
      requests = Map.empty<Nat, NewServiceRequest>();
      appointments = Map.empty<Nat, NewAppointment>();
      notices = Map.empty<Nat, NewNotice>();
    };
  };
};
