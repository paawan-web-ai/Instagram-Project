import Sidebar from "../components/SideBar/Sidebar";
import "../../../index.css";
import Topstories from "../components/TopStories/Topstories";
import Posts from "../components/PostPage/Posts";
import Rightsidebar from "../components/RightSideBar/Rightsidebar";

const Home = () => {
  return (
    <div className="home-layout">
      <Sidebar />
      <main className="feed-column">
        <Topstories />
        <Posts />
      </main>
      <Rightsidebar />
    </div>
  );
};

export default Home;
