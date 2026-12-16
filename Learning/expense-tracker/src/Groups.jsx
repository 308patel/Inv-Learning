import { useState, useEffect, useMemo } from "react";
import { ArrowUpRight, Plus, ArrowDownLeft, ShoppingBag, Users, PlusCircle, UserPlus, Mail, Check, X } from "lucide-react";
import { useContext } from "react";
import { Context } from "./Context";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { getMyGroups, getAllGroups, createGroup, getUsersToInvite } from "./api/groups/groupsApi";
import { getInvitations, addInvitation, respondToInvitation } from "./api/invitations/invitationsApi";

const Groups = () => {
  const { token } = useContext(Context);
  const [activeTab, setActiveTab] = useState('my-groups');
  const [addGroupForm, setAddGroupForm] = useState(false);
  const [inviteForm, setInviteForm] = useState({ user_id: '', group_id: '' });
  const [myGroups, setMyGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [usersToAdd, setUsersToAdd] = useState([]);
  const navigate = useNavigate();
  const handleAccept = async (id) => {
    try {
      const response = await respondToInvitation(id, 'approved', token);
      if (response.data.status == 200 || response.status == 200) {
        toast.success(response.data.message);
        setInviteForm({ user_id: '', group_id: '' });
        setActiveTab('my-groups');
        fetchGroups();
      }
    } catch (error) {
      console.log("error in accept invite", error.response);
      toast.error(error.response?.data?.message || "Failed to accept invitation");
      if (error.response?.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

  const handleReject = async (id) => {
    try {
      const response = await respondToInvitation(id, 'rejected', token);
      if (response.data.status == 200 || response.status == 200) {
        setInvitations(invitations.filter(inv => inv.id != id));
        toast.success(response.data.message);
        setActiveTab('my-groups');
        fetchGroups();
      }
    } catch (error) {
      console.log("error in reject invite", error.response);
      toast.error(error.response?.data?.message || "Failed to reject invitation");
      if (error.response?.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

  const handleAddGroup = async () => {
    try {
      const response = await createGroup({
        groupname: addGroupForm.groupName,
        groupdescription: addGroupForm.groupDescription,
      }, token);

      console.log("response.data", response.data);
      if (response.data.status == 201) {
        toast.success(response.data.message);
        setAddGroupForm({ groupName: '', groupDescription: '' });
        setActiveTab('my-groups');
        fetchGroups();
        setAllGroups([...allGroups, response.data.group]);
        
        setAllGroups([...allGroups, response.data.group]);
      }
    }
    catch (error) {
      console.log("error in add group", error.response);
      toast.error(error.response?.data?.message || "Failed to create group");
    }
  };


  // to view logged in user groups
  const fetchGroups = async () => {
    try {
      const response = await getMyGroups(token);

      if (response.data.status == 200) {
        setMyGroups(response.data.groups);
      }
    } catch (error) {
      console.log("error in fetch group", error.response);
      toast.error(error.response?.data?.message || "Failed to fetch groups");
      if (error.response?.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

  const userGroupInfo = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/invites/user-group-info', {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          'Cache-Control': 'no-cache',
        }
      });

      if (response.data.status == 201) {
        toast.success(response.data.message);
        setAddGroupForm({ groupName: '', groupDescription: '' });
        setActiveTab('my-groups');
        fetchGroups();
      }
    }
    catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  }

  const fetchAllGroups = async () => {
    try {
      const response = await getAllGroups(token);

      if (response.data.status == 200) {
        setAllGroups(response.data.groups);
      }
    } catch (error) {
      console.log("error in fetch group", error.response);
      toast.error(error.response.data.message);
      if (error.response.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
      console.log(error);
    }
  }

  const handleFetchUsersToAdd = async (id) => {
    try {
      const response = await getUsersToInvite(id, token);

      if (response.data.status == 200) {
        setUsersToAdd(response.data.users);
      }
    } catch (error) {
      console.log("error in fetch user", error.response);
      toast.error(error.response.data.message);
      if (error.response.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
      console.log(error);
    }
  }

  const handleInvite = async () => {
    try {
      const response = await addInvitation({
        user_id: inviteForm.user_id,
        group_id: inviteForm.group_id,
      }, token);
      if (response.data.status == 201) {
        toast.success(response.data.message);
        setAddGroupForm({ groupName: '', groupDescription: '' });
        setActiveTab('my-groups');
        fetchGroups();
        
        fetchGroups();
      }
    } catch (error) {
      console.log("error in fetch group", error.response);
      toast.error(error.response.data.message);
      if (error.response.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
      console.log(error);
    }
  }

  const getInvitations = async () => {
    try {

      console.log("get invitation")
      const response = await getInvitations(token);

      if (response.data.status == 200) {
        const newInvitations = response.data.invitations.filter(inv => !invitations.some(e => e.id === inv.id));
        setInvitations([...invitations, ...newInvitations]);
      }
    } catch (error) {
      console.log("error in get invitations", error.response);
      toast.error(error.response.data.message);
      if (error.response.status == 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
      console.log(error);
    }
  }

  useEffect(() => {
    //get logged in user groups
    fetchGroups();
    //get all groups where logged in user is invited but not accepted or rejected
    fetchAllGroups();
    // userGroupInfo();
    getInvitations();
  }, []);

  useMemo(() => {
  }, [addGroupForm, inviteForm,  myGroups, invitations, allGroups,usersToAdd]);


  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="heading-font" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Groups & Collaboration</h2>
        <p style={{ color: 'var(--text-dim)' }}>Manage your shared expenses and groups.</p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('my-groups')}
          className={`glass-card ${activeTab === 'my-groups' ? 'active-tab' : ''}`}
          style={{ padding: '0.75rem 1.5rem', flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: activeTab === 'my-groups' ? '1px solid var(--primary)' : '' }}
        >
          <Users size={18} color={activeTab === 'my-groups' ? 'var(--primary)' : 'currentColor'} />
          <span style={{ fontWeight: 600, color: activeTab === 'my-groups' ? 'var(--primary)' : 'inherit' }}>My Groups</span>
        </button>
        <button
          onClick={() => setActiveTab('add-group')}
          className={`glass-card ${activeTab === 'add-group' ? 'active-tab' : ''}`}
          style={{ padding: '0.75rem 1.5rem', flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: activeTab === 'add-group' ? '1px solid var(--primary)' : '' }}
        >
          <PlusCircle size={18} color={activeTab === 'add-group' ? 'var(--primary)' : 'currentColor'} />
          <span style={{ fontWeight: 600, color: activeTab === 'add-group' ? 'var(--primary)' : 'inherit' }}>Add Group</span>
        </button>
        <button
          onClick={() => setActiveTab('invite')}
          className={`glass-card ${activeTab === 'invite' ? 'active-tab' : ''}`}
          style={{ padding: '0.75rem 1.5rem', flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: activeTab === 'invite' ? '1px solid var(--primary)' : '' }}
        >
          <UserPlus size={18} color={activeTab === 'invite' ? 'var(--primary)' : 'currentColor'} />
          <span style={{ fontWeight: 600, color: activeTab === 'invite' ? 'var(--primary)' : 'inherit' }}>Invite User</span>
        </button>
        <button
          onClick={() => setActiveTab('invitations')}
          className={`glass-card ${activeTab === 'invitations' ? 'active-tab' : ''}`}
          style={{ padding: '0.75rem 1.5rem', flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: activeTab === 'invitations' ? '1px solid var(--primary)' : '' }}
        >
          <Mail size={18} color={activeTab === 'invitations' ? 'var(--primary)' : 'currentColor'} />
          <span style={{ fontWeight: 600, color: activeTab === 'invitations' ? 'var(--primary)' : 'inherit' }}>Invitations</span>
          <span style={{ background: 'var(--primary)', color: 'white', fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '1rem', marginLeft: '0.25rem' }}>{invitations?.length || 0}</span>
        </button>
      </div>

      <div className="glass-card" style={{ minHeight: '400px' }}>
        {activeTab === 'my-groups' && (
          <div className="fade-in">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Your Active Groups</h3>
            <div className="stats-grid">
              {myGroups && myGroups.length > 0 ? myGroups.map((group) => (
                <div key={group.id} className="glass-card" style={{ background: 'rgba(99, 102, 241, 0.05)', cursor: 'pointer' }} onClick={() => navigate(`/groups/${group.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div className="icon-box" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
                      <Users size={24} />
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '1rem' }}>{group?.memberCount || 0} Members</span>
                  </div>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{group.groupname}</h4>
                  <p>
                    {group.description}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>{group.groupdescription}</p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div className="avatar" style={{ width: '30px', height: '30px', fontSize: '0.7rem' }}>?</div>
                  </div>
                </div>
              )) : (<div>No groups found</div>)}

            </div>
          </div>
        )}

        {activeTab === 'add-group' && (
          <div className="fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div className="icon-box" style={{ margin: '0 auto 1rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', width: '60px', height: '60px', borderRadius: '50%' }}>
                <PlusCircle size={30} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Create a New Group</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Groups allow you to split bills and track shared expenses easily.</p>
            </div>

            <form onSubmit={(e) => e.preventDefault()}>
              <div className="form-group">
                <label>Group Name</label>
                <input type="text" className="form-input" placeholder="e.g., Office Lunch, Miami Trip" onChange={(e) => { setAddGroupForm({ ...addGroupForm, groupName: e.target.value }) }} />
              </div>
              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea className="form-input" placeholder="What is this group for?" rows="3" style={{ resize: 'none' }} onChange={(e) => { setAddGroupForm({ ...addGroupForm, groupDescription: e.target.value }) }} ></textarea>
              </div>
              <div className="form-group">
                <label>Currency</label>
                <select className="form-input" onChange={(e) => { setAddGroupForm({ ...addGroupForm, groupCurrency: e.target.value }) }}>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }} onClick={handleAddGroup}>
                <PlusCircle size={18} /> Create Group
              </button>
            </form>
          </div>
        )}

        {activeTab === 'invite' && (
          <div className="fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div className="icon-box" style={{ margin: '0 auto 1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', width: '60px', height: '60px', borderRadius: '50%' }}>
                <UserPlus size={30} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Invite Users</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Add friends or family members to your existing groups.</p>
            </div>

            <form onSubmit={(e) => e.preventDefault()}>
              <div className="form-group">
                <label>Select Group</label>
                <select className="form-input" onChange={(e) => { handleFetchUsersToAdd(e.target.value); setInviteForm({ ...inviteForm, group_id: e.target.value }) }}>
                  <option value="">-- Choose a group --</option>
                  {allGroups?.length > 0 && allGroups.map(group => (
                    <option key={group.id} value={group.id}>{group.groupname}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>User Email address</label>
                <select className="form-input" value={inviteForm.user_id} onChange={(e) => { setInviteForm({ ...inviteForm, user_id: e.target.value }) }}>
                  <option value="">-- select user to add --</option>
                  {usersToAdd?.length > 0 && usersToAdd.map(user => (
                    <option key={user.id} value={user.id}>{user.email.toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select className="form-input">
                  <option value="member">Member (Can add expenses)</option>
                  <option value="admin">Admin (Can manage users & settings)</option>
                </select>
              </div>
              <button type="submit" onClick={() => { handleInvite(); }} className="btn-primary" style={{ width: '100%', marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={18} /> Send Invitation
              </button>
            </form>
          </div>
        )}

        {activeTab === 'invitations' && (
          <div className="fade-in">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Pending Invitations</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {invitations?.length > 0 && invitations.map(invitation => (


                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="icon-box" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
                      <Users size={24} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.1rem' }}>{invitation.group.groupname}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Invited by <span style={{ color: 'white' }}>{invitation.inviter.name}</span></p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn-primary" onClick={() => { handleAccept(invitation.id) }} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                      <Check size={16} /> Accept
                    </button>
                    <button className="glass-card" onClick={() => { handleReject(invitation.id) }} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#f43f5e', background: 'rgba(244, 63, 94, 0.1)', border: 'none' }}>
                      <X size={16} /> Decline
                    </button>
                  </div>
                </div>

              ))}

              {/* <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                    <Users size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>Startup Project</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Invited by <span style={{ color: 'white' }}>Mike Ross</span></p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button className="btn-primary" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                    <Check size={16} /> Accept
                  </button>
                  <button className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#f43f5e', background: 'rgba(244, 63, 94, 0.1)', border: 'none' }}>
                    <X size={16} /> Decline
                  </button>
                </div>
              </div> */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Groups;
