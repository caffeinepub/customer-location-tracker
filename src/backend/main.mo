import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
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

  // Customer Entry Types
  type CustomerEntryId = Nat;

  type CustomerEntry = {
    customerName : Text;
    location : Text;
    createdAt : Int;
  };

  module CustomerEntry {
    public func compare(a : CustomerEntry, b : CustomerEntry) : Order.Order {
      Int.compare(b.createdAt, a.createdAt); // sort by newest first
    };
  };

  // Customer Entry State
  let customerEntries = Map.empty<CustomerEntryId, CustomerEntry>();
  var nextCustomerId : CustomerEntryId = 1;

  // Customer Entry Public API
  public shared ({ caller }) func addCustomerEntry(customerName : Text, location : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add customer entries");
    };
    let entry : CustomerEntry = {
      customerName;
      location;
      createdAt = Time.now();
    };
    customerEntries.add(nextCustomerId, entry);
    nextCustomerId += 1;
  };

  public query ({ caller }) func listEntries() : async [(CustomerEntryId, CustomerEntry)] {
    // Public access - no authorization check required
    customerEntries.entries().toArray().sort(
      func((_, entry1), (_, entry2)) {
        CustomerEntry.compare(entry1, entry2);
      }
    );
  };

  public shared ({ caller }) func deleteCustomerEntry(entryId : CustomerEntryId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete customer entries");
    };
    if (not customerEntries.containsKey(entryId)) {
      Runtime.trap("Customer entry does not exist");
    };
    customerEntries.remove(entryId);
  };
};
