"use client";

import React, { useState, useContext, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import Style from "./NavBar.module.css";
import { ChatAppContext } from "../../Context/ChatAppContext";
import Model from "../Model/Model";
import Error from "../Error/Error";
import images from "../../assets";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [openModel, setOpenModel] = useState(false);
  const [modelType, setModelType] = useState("");

  const context = useContext(ChatAppContext);
  
  const account = context?.account || "";
  const userName = context?.userName || "";
  const connectWallet = context?.connectWallet || (() => {});
  const createAccount = context?.createAccount || (() => {});
  const addFriend = context?.addFriend || (() => {});
  const error = context?.error || "";
  const setError = context?.setError || (() => {});
  const loading = context?.loading || false;

  const menuItems = [
    { menu: "All User", link: "/alluser", icon: "👥" },
    { menu: "CHAT", link: "/", icon: "💬" },
    { menu: "CONTACT", link: "/contact", icon: "📞" },
    { menu: "SETTING", link: "/setting", icon: "⚙️" },
    { menu: "FAQS", link: "/faqs", icon: "❓" },
    { menu: "TERMS", link: "/terms", icon: "📜" },
  ];

  const handleWalletClick = () => {
    if (!account) {
      connectWallet();
      return;
    }

    if (!userName) {
      setModelType("create");
      setOpenModel(true);
      return;
    }

    router.push("/profile");
  };

  const handleAddFriend = () => {
    setModelType("addFriend");
    setOpenModel(true);
  };

  useEffect(() => {
    if (userName && openModel && modelType === "create") {
      setTimeout(() => {
        setOpenModel(false);
        setModelType("");
      }, 1000);
    }
  }, [userName, openModel, modelType]);

  // Close mobile menu when route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const displayAddress = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : "";

  return (
    <div className={Style.NavBar}>
      <div className={Style.NavBar_Box}>
        {/* LOGO */}
        <div className={Style.NavBar_Box_left}>
          <Link href="/">
            <Image
              src={images.logo}
              alt="logo"
              width={50}
              height={50}
              priority
            />
          </Link>
        </div>

        {/* MENU */}
        <div className={Style.NavBar_Box_right}>
          {/* Desktop Menu */}
          <div className={Style.NavBar_Box_right_menu}>
            {menuItems.map((item, i) => (
              <Link
                key={i}
                href={item.link}
                className={`${Style.NavBar_Box_right_menu_item_link} ${
                  pathname === item.link ? Style.active_btn : ""
                }`}
              >
                <span style={{ marginRight: "5px" }}>{item.icon}</span>
                {item.menu}
              </Link>
            ))}
          </div>

          {/* Mobile Menu */}
          <div className={`${Style.mobile_menu} ${open ? Style.active : ""}`}>
            <button
              className={Style.mobile_menu_close}
              onClick={() => setOpen(false)}
            >
              <Image
                src={images.close}
                alt="close"
                width={20}
                height={20}
              />
            </button>
            
            <div style={{ marginTop: "3rem" }}>
              {menuItems.map((item, i) => (
                <Link
                  key={i}
                  href={item.link}
                  className={`${Style.mobile_menu_item_link} ${
                    pathname === item.link ? Style.active_btn : ""
                  }`}
                >
                  <span style={{ marginRight: "10px" }}>{item.icon}</span>
                  {item.menu}
                </Link>
              ))}
            </div>
          </div>

          {/* Wallet & Action Buttons */}
          <div className={Style.NavBar_Box_right_connect}>
            <button
              onClick={handleWalletClick}
              disabled={loading}
              className={Style.connect_button}
            >
              {!account ? (
                "Connect Wallet"
              ) : (
                <div className={Style.account_info}>
                  <span className={Style.user_name}>
                    {userName || "Create Account"}
                  </span>
                  {userName && (
                    <span className={Style.address_tag}>
                      {displayAddress}
                    </span>
                  )}
                </div>
              )}
            </button>

            {userName && (
              <button
                onClick={handleAddFriend}
                className={Style.add_friend_button}
                disabled={loading}
              >
                + Add Friend
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={Style.NavBar_Box_right_open}
            onClick={() => setOpen(true)}
          >
            <Image
              src={images.open}
              alt="menu"
              width={20}
              height={20}
            />
          </button>
        </div>
      </div>

      {/* Modals */}
      {openModel && modelType === "create" && (
        <Model
          openBox={setOpenModel}
          title="WELCOME TO"
          head="CHAT BUDDY"
          info="Create your account to start chatting."
          smallInfo="Enter your name."
          image={images.hero}
          functionName={createAccount}
          isLoading={loading}
          isAddFriend={false}
        />
      )}

      {openModel && modelType === "addFriend" && (
        <Model
          openBox={setOpenModel}
          title="ADD FRIEND"
          head="CHAT BUDDY"
          info="Add a friend to start chatting."
          smallInfo="Enter friend's name and wallet address."
          image={images.addFriend || images.hero}
          functionName={addFriend}
          isLoading={loading}
          isAddFriend={true}
        />
      )}

      {/* Error */}
      {error && <Error error={error} setError={setError} />}
    </div>
  );
};

export default Navbar;