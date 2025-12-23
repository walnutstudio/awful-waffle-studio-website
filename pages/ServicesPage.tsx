import React, { useEffect, useRef, useState } from 'react';
import './ServicesPage.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import characterImage from '../data/gd-engagement-model-removebg-preview.png';

gsap.registerPlugin(ScrollTrigger);

interface ProcessStep {
  title: string;
  items: { icon: string; title: string; desc: string }[];
}

const processSteps: ProcessStep[] = [
  {
    title: "01 Discovery Phase",
    items: [
      { icon: "💡", title: "Ideation & Concept", desc: "Workshop game ideas and gameplay hooks to establish unique selling points" },
      { icon: "📝", title: "Feasibility Assessment", desc: "Analyze technical requirements and ensure concept achievability within budget constraints" },
      { icon: "📅", title: "Project Planning", desc: "Define scope, create schedules, and estimate budgets with resource allocation" },
      { icon: "📄", title: "Initial GDD Creation", desc: "Document core mechanics, story overview, and preliminary features" },
      { icon: "⚙️", title: "Tech Stack Selection", desc: "Choose an appropriate game engine and technologies based on project requirements" },
      { icon: "🎨", title: "Art Style Direction", desc: "Establish visual style guides and aesthetic benchmarks for a consistent vision" }
    ]
  },
  {
    title: "02 Pre-Production",
    items: [
      { icon: "🏗️", title: "Architecture Setup", desc: "Create repositories, establish version control, and configure integration systems" },
      { icon: "⛓️", title: "Development of Pipeline", desc: "Define asset pipelines and set up efficient content creation workflows" },
      { icon: "🎮", title: "Prototype Development", desc: "Build playable prototypes to validate mechanics and gather early feedback" },
      { icon: "🖌️", title: "Art Style Guide", desc: "Produce concept art and detailed guides for characters, environments, and UI" },
      { icon: "📍", title: "Milestone Planning", desc: "Break the project into phases with production schedules and feature milestones" },
      { icon: "👥", title: "Team Assembly", desc: "Assign roles, recruit talent, and conduct kick-off meetings for team alignment" }
    ]
  },
  {
    title: "03 Asset Production",
    items: [
      { icon: "🧊", title: "Modeling & Texturing", desc: "Create detailed models for characters, environments, and items with advanced effects" },
      { icon: "✏️", title: "Art & UI Design", desc: "Produce icons, HUD elements, and intuitive user interfaces aligned with art style" },
      { icon: "🎬", title: "Animation & VF", desc: "Develop character animations, combat sequences, and visual effects systems" },
      { icon: "🎵", title: "Audio Production", desc: "Compose music themes, create soundscapes, and develop comprehensive sound libraries" },
      { icon: "🔄", title: "Integration Testing", desc: "Import and test assets in-engine for proper appearance and performance" },
      { icon: "✅", title: "QA Review", desc: "Conduct reviews for consistency and optimization across target platforms" }
    ]
  },
  {
    title: "04 Game Development",
    items: [
      { icon: "💻", title: "System Implementation", desc: "Code gameplay mechanics, AI behavior, physics, and core functionality" },
      { icon: "📦", title: "Content Integration", desc: "Import assets into levels, populate environments, and integrate audio with triggers" },
      { icon: "📜", title: "Scripting & Level Design", desc: "Define spawns, progression, quest logic, and interactive gameplay events" },
      { icon: "🔄", title: "Iterative Development", desc: "Follow MVP to Alpha to Beta progression with continuous testing and refinement" },
      { icon: "📈", title: "Performance Monitoring", desc: "Track frame rates, memory usage, and optimization metrics throughout development" },
      { icon: "🔍", title: "Quality Testing", desc: "Conduct regular playtests, identify issues, and implement fixes to maintain vision" }
    ]
  },
  {
    title: "05 Deployment & Maintenance",
    items: [
      { icon: "🚀", title: "Soft Launch", desc: "Release to limited markets to gather user data and performance metrics" },
      { icon: "🌍", title: "Global Release", desc: "Full-scale launch across all target platforms and stores" },
      { icon: "🛡️", title: "Server Monitoring", desc: "24/7 uptime monitoring and backend stability management" },
      { icon: "🐛", title: "Bug Fixing", desc: "Rapid response teams to address post-launch critical issues" }
    ]
  },
  {
    title: "06 Live Game Services",
    items: [
      { icon: "📊", title: "Analytics Integration", desc: "Track player behavior and KPIs to inform content strategy" },
      { icon: "🎉", title: "LiveOps Events", desc: "Regular seasonal events, tournaments, and content updates" },
      { icon: "💰", title: "Monetization", desc: "Optimize in-app purchases, ads, and economy balancing" },
      { icon: "🤝", title: "Community Management", desc: "Engage with players and build a loyal community" }
    ]
  }
];

const techStackItems = [
  { name: "Unity 3D", color: "#ffffff", svg: <svg viewBox="0 0 120 60" fill="currentColor"><path d="M65.852 22.815h-3.498V30.9c0 2.074-.853 3.732-3.36 3.732-2.48.027-3.2-1.68-3.2-3.84v-7.97h-3.5v8.85c0 2.56.907 6.2 5.704 6.237 2.64.027 3.945-1.253 4.557-2.4v1.945h3.284zm1.382 14.63h3.492V29.37c0-2.052.853-3.704 3.332-3.732 2.452 0 3.172 1.68 3.172 3.865v7.942h3.492v-8.822c0-2.585-.907-6.237-5.677-6.264-2.612-.027-3.92 1.253-4.557 2.4l.027-1.945h-3.28v14.63zm14.82-16.605h3.492v-3.12h-3.492v3.1zm0 16.604h3.492v-14.63h-3.492zm7.145.002h3.492v-11.94h2.505l-1.037-2.692H92.7V17.72h-3.5v5.096h-2.425v2.692H89.2zm9.367 5.117h3.73L110 22.815h-3.732l-3.52 9.727-3.564-9.727h-3.738l5.517 14.074zM45.53 26.256l-3.9-14.464L27.1 15.67l-2.148 3.776-4.35-.03L10 30.003l10.622 10.585 4.357-.033 2.15 3.776 14.5 3.876 3.887-14.462L43.32 30zm-9.1-9.046l-6.37 11.004H17.32l8.02-8.16zm-6.37 14.6l6.37 11.003-11.1-2.852-8.02-8.148h12.74zm3.1-1.787L39.542 19l3.08 11.004-3.08 11z" /></svg> },
  { name: "Unreal Engine 5", color: "#ffffff", svg: <svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 0c-8.766 0-15.865 7.161-15.865 16s7.099 16 15.865 16c8.76 0 15.865-7.161 15.865-16s-7.104-16-15.87-16zM16 0.703c4.047 0 7.859 1.594 10.724 4.479 2.859 2.875 4.453 6.766 4.443 10.818 0 4.083-1.578 7.927-4.443 10.818-2.828 2.87-6.693 4.484-10.724 4.479-4.031 0.005-7.896-1.609-10.724-4.479-2.859-2.875-4.458-6.766-4.448-10.818 0-4.083 1.583-7.927 4.443-10.818 2.828-2.875 6.698-4.49 10.729-4.479zM15.203 6.333c-2.583 0.693-4.974 2.021-8.161 5.677s-2.583 6.677-2.583 6.677c0 0 0.88-2.078 2.995-4.266 1.005-1.036 1.75-1.385 2.266-1.385 0.458-0.026 0.844 0.344 0.844 0.802v7.422c0 0.734-0.474 0.896-0.911 0.885-0.37-0.005-0.714-0.135-0.714-0.135 2.172 3.156 7.37 3.599 7.37 3.599l2.281-2.438 0.052 0.047 2.089 1.781c3.823-2.271 5.667-6.479 5.667-6.479-1.708 1.802-2.792 2.224-3.438 2.224-0.573-0.005-0.797-0.339-0.797-0.339-0.031-0.156-0.083-2.417-0.104-4.677-0.021-2.339 0-4.682 0.115-4.688 0.661-1.24 2.766-3.74 2.766-3.74-3.932 0.776-6.073 3.354-6.073 3.354-0.635-0.5-1.927-0.417-1.927-0.417 0.604 0.333 1.208 1.302 1.208 2.104v7.896c0 0-1.318 1.161-2.333 1.161-0.604 0-0.974-0.328-1.177-0.599-0.078-0.104-0.146-0.219-0.198-0.344v-9.75c-0.141 0.104-0.313 0.161-0.484 0.167-0.219 0-0.443-0.109-0.594-0.427-0.115-0.24-0.188-0.599-0.188-1.125 0-1.797 2.031-2.99 2.031-2.99z" /> </svg> },
  { name: "React", color: "#61DAFB", svg: <svg viewBox="0 0 32 32" fill="currentColor"><path d="M14.313 22.211c0.55 0.025 1.112 0.043 1.681 0.043 0.575 0 1.143-0.012 1.7-0.043-0.557 0.72-1.107 1.357-1.689 1.964l0.008-0.008c-0.579-0.6-1.135-1.238-1.659-1.902l-0.041-0.054zM8.615 21.411c1.083 0.275 2.404 0.509 3.752 0.653l0.131 0.011c0.825 1.133 1.659 2.13 2.554 3.068l-0.011-0.012c-1.311 1.463-3.080 2.491-5.081 2.86l-0.055 0.008c-0.004 0-0.008 0-0.012 0-0.248 0-0.482-0.061-0.687-0.169l0.008 0.004c-0.832-0.475-1.193-2.292-0.912-4.627 0.067-0.575 0.177-1.18 0.312-1.797zM23.398 21.398c0.118 0.474 0.229 1.078 0.308 1.692l0.009 0.086c0.287 2.334-0.067 4.149-0.892 4.634-0.184 0.102-0.404 0.162-0.638 0.162-0.023 0-0.046-0.001-0.069-0.002l0.003 0c-2.053-0.375-3.821-1.396-5.129-2.841l-0.007-0.008c0.879-0.923 1.707-1.918 2.466-2.965l0.058-0.084c1.476-0.154 2.799-0.392 4.088-0.717l-0.197 0.042zM9.784 17.666c0.25 0.49 0.512 0.978 0.8 1.468q0.431 0.731 0.881 1.428c-0.868-0.127-1.706-0.287-2.507-0.482 0.225-0.787 0.507-1.602 0.825-2.416zM22.212 17.641c0.331 0.821 0.612 1.64 0.845 2.434-0.8 0.196-1.645 0.362-2.519 0.487 0.3-0.469 0.6-0.952 0.881-1.447 0.281-0.487 0.544-0.985 0.795-1.475zM7.619 12.292c0.436 1.478 0.904 2.714 1.449 3.906l-0.075-0.182c-0.466 1.005-0.927 2.234-1.305 3.499l-0.052 0.205c-0.706-0.217-1.274-0.43-1.827-0.669l0.115 0.044c-2.164-0.921-3.564-2.132-3.564-3.092s1.4-2.177 3.564-3.094c0.525-0.225 1.1-0.428 1.694-0.617zM24.358 12.287c0.605 0.187 1.18 0.396 1.718 0.622 2.164 0.925 3.564 2.134 3.564 3.094-0.006 0.96-1.406 2.174-3.57 3.093-0.525 0.225-1.1 0.427-1.693 0.616-0.44-1.483-0.908-2.718-1.451-3.912l0.076 0.188c0.464-1.004 0.926-2.233 1.303-3.498l0.053-0.206zM20.53 11.444c0.869 0.129 1.706 0.287 2.507 0.484-0.225 0.79-0.506 1.602-0.825 2.416-0.25-0.487-0.512-0.978-0.8-1.467-0.281-0.49-0.581-0.967-0.881-1.432zM11.458 11.444c-0.3 0.471-0.6 0.953-0.88 1.45-0.281 0.487-0.544 0.977-0.794 1.467-0.331-0.82-0.612-1.637-0.845-2.433 0.8-0.187 1.643-0.354 2.518-0.482zM16 11.126c0.925 0 1.846 0.042 2.752 0.116q0.761 1.091 1.478 2.324 0.697 1.2 1.272 2.432c-0.385 0.819-0.807 1.637-1.266 2.437-0.475 0.825-0.966 1.61-1.475 2.337-0.91 0.079-1.832 0.122-2.762 0.122-0.925 0-1.846-0.044-2.752-0.116-0.507-0.727-1.002-1.505-1.478-2.324q-0.697-1.2-1.272-2.432c0.379-0.821 0.807-1.641 1.266-2.442 0.475-0.825 0.966-1.607 1.475-2.334 0.91-0.080 1.832-0.122 2.762-0.122zM15.981 7.845c0.58 0.6 1.136 1.237 1.659 1.901l0.040 0.053c-0.55-0.025-1.112-0.042-1.681-0.042-0.575 0-1.143 0.012-1.7 0.042 0.556-0.72 1.106-1.357 1.689-1.964l-0.008 0.008zM9.88 4.033c2.053 0.376 3.82 1.397 5.129 2.841l0.007 0.008c-0.879 0.924-1.707 1.919-2.466 2.968l-0.058 0.084c-1.475 0.153-2.798 0.389-4.086 0.714l0.196-0.042c-0.14-0.612-0.244-1.205-0.317-1.774-0.287-2.334 0.067-4.149 0.892-4.632 0.206-0.097 0.447-0.157 0.701-0.165l0.003-0zM22.090 4.008v0.008c0.013-0 0.028-0.001 0.044-0.001 0.239 0 0.464 0.059 0.662 0.163l-0.008-0.004c0.832 0.477 1.193 2.293 0.912 4.629-0.067 0.575-0.177 1.181-0.312 1.799-1.085-0.278-2.406-0.513-3.754-0.656l-0.128-0.011c-0.826-1.134-1.66-2.131-2.555-3.070l0.012 0.012c1.311-1.46 3.077-2.488 5.074-2.859l0.056-0.009zM22.096 2.646c-2.442 0.371-4.556 1.557-6.1 3.268l-0.008 0.009c-1.555-1.71-3.669-2.888-6.051-3.245l-0.056-0.007c-0.013-0-0.029-0-0.045-0-0.491 0-0.952 0.129-1.351 0.355l0.014-0.007c-1.718 0.991-2.103 4.079-1.216 7.954-3.804 1.175-6.278 3.053-6.278 5.032 0 1.987 2.487 3.87 6.302 5.036-0.88 3.89-0.487 6.983 1.235 7.973 0.378 0.217 0.832 0.344 1.315 0.344 0.022 0 0.044-0 0.065-0.001l-0.003 0c2.442-0.371 4.556-1.558 6.1-3.27l0.008-0.009c1.555 1.711 3.669 2.889 6.051 3.246l0.056 0.007c0.015 0 0.034 0 0.052 0 0.488 0 0.947-0.128 1.344-0.351l-0.014 0.007c1.717-0.99 2.103-4.078 1.216-7.954 3.79-1.165 6.264-3.047 6.264-5.029 0-1.987-2.487-3.87-6.302-5.039 0.88-3.886 0.487-6.982-1.235-7.973-0.382-0.219-0.84-0.348-1.328-0.348-0.013 0-0.026 0-0.039 0l0.002-0zM18.787 16.005c0 1.543-1.251 2.794-2.794 2.794s-2.794-1.251-2.794-2.794c0-1.543 1.251-2.794 2.794-2.794 0.772 0 1.47 0.313 1.976 0.818v0c0.506 0.506 0.818 1.204 0.818 1.976 0 0 0 0 0 0v0z"></path></svg> },
  { name: "Node.js", color: "#339933", svg: <svg viewBox="0 0 512 512" fill="currentColor"><path fillRule="evenodd" clipRule="evenodd" d="M115.889,151.885l-24.053-13.773c-1.512-0.891-2.451-2.499-2.451-4.244v-29.306c0-1.745-0.928-3.364-2.443-4.232l-10.239-5.899c-0.742-0.444-1.601-0.662-2.432-0.662c-0.854,0-1.689,0.218-2.451,0.662l-10.246,5.899c-1.516,0.869-2.44,2.488-2.44,4.232v29.306c0,1.745-0.928,3.342-2.446,4.244l-24.061,13.773c-0.747,0.458-1.675,0.458-2.429,0c-0.766-0.421-1.22-1.234-1.22-2.107l-0.089-62.733c0-1.759,0.938-3.375,2.447-4.247L71.819,59.5c0.695-0.403,1.46-0.61,2.232-0.643c0.06,0,0.352,0,0.422,0c0.776,0.033,1.541,0.24,2.229,0.643l40.48,23.299c1.52,0.873,2.443,2.488,2.443,4.247l-0.078,62.733c0,0.873-0.469,1.686-1.216,2.107C117.586,152.344,116.643,152.344,115.889,151.885z M271.617,135.07V88.317c0-1.748,0.932-3.36,2.443-4.232l40.503-23.373c1.508-0.873,3.371-0.876,4.887-0.004l10.136,5.844c0.532,0.307,1.187,0.307,1.715,0c0.525-0.307,0.854-0.872,0.854-1.482V2.943c0-0.869,0.459-1.667,1.205-2.11c0.751-0.437,1.675-0.444,2.433-0.022l24.098,13.448c1.552,0.861,2.51,2.499,2.51,4.27V135.07c0,1.749-0.932,3.36-2.447,4.236l-40.502,23.388c-1.512,0.88-3.379,0.88-4.895,0l-40.495-23.388C272.549,138.43,271.617,136.818,271.617,135.07z M301.781,119.711c0,0.436,0.232,0.839,0.609,1.057l13.906,8.014c0.377,0.214,0.843,0.214,1.22,0l13.906-8.014c0.377-0.218,0.609-0.621,0.609-1.057v-16.058c0-0.436-0.232-0.843-0.609-1.057l-13.902-8.033c-0.381-0.218-0.847-0.218-1.228,0l-13.906,8.033c-0.373,0.214-0.605,0.621-0.605,1.057V119.711z M480.675,83.449l-40.235-23.365c-1.513-0.88-3.383-0.883-4.898-0.004l-40.487,23.369c-1.512,0.873-2.443,2.488-2.443,4.236v46.738c0,1.759,0.946,3.378,2.47,4.251l40.232,22.921c1.481,0.851,3.304,0.854,4.794,0.03L464.44,148.1c0.772-0.433,1.253-1.242,1.257-2.122c0.007-0.88-0.462-1.697-1.228-2.137l-40.738-23.384c-0.758-0.436-1.228-1.246-1.228-2.122v-14.645c0-0.873,0.466-1.682,1.224-2.122l12.679-7.312c0.754-0.433,1.686-0.433,2.439,0l12.687,7.312c0.758,0.44,1.224,1.25,1.224,2.122v11.525c0,0.873,0.469,1.682,1.227,2.118c0.758,0.433,1.689,0.433,2.447-0.004l24.245-14.095c1.512-0.876,2.437-2.487,2.437-4.232V87.678C483.111,85.933,482.187,84.321,480.675,83.449z M152.783,138.441l40.48,23.387c1.516,0.873,3.378,0.873,4.894,0l40.495-23.387c1.512-0.876,2.443-2.488,2.443-4.236V87.434c0-1.745-0.932-3.364-2.447-4.236l-40.491-23.365c-1.516-0.876-3.378-0.876-4.891,0l-40.483,23.365c-1.516,0.873-2.447,2.492-2.447,4.236v46.771C150.336,135.954,151.268,137.565,152.783,138.441z M393.945,246.323l-124.834-72.14c-7.833-4.465-18.338-4.465-26.237,0l-124.838,72.14c-8.088,4.658-13.093,13.396-13.093,22.755v144.073c0,9.353,5.005,18.102,13.093,22.767l32.732,18.856c15.861,7.807,21.547,7.807,28.759,7.807c23.477,0,36.968-14.202,36.968-38.969V281.373c0-2.012-1.641-3.597-3.618-3.597h-15.832c-2.011,0-3.626,1.585-3.626,3.597v142.239c0,10.979-11.363,21.905-29.916,12.639l-34.199-19.769c-1.205-0.654-1.971-1.948-1.971-3.331V269.078c0-1.367,0.766-2.728,1.978-3.423l124.764-72.015c1.156-0.673,2.694-0.673,3.844,0l124.79,71.996c1.193,0.714,1.937,2.029,1.937,3.441v144.073c0,1.383-0.743,2.706-1.907,3.371l-124.841,72.06c-1.068,0.65-2.706,0.65-3.867,0l-32.022-19.015c-0.953-0.547-2.173-0.754-3.098-0.229c-8.864,5.031-10.542,5.692-18.845,8.576c-2.055,0.717-5.09,1.948,1.128,5.419l41.682,24.663c3.992,2.313,8.535,3.504,13.093,3.504c4.624,0,9.152-1.19,13.145-3.504l124.834-72.078c8.084-4.705,13.114-13.414,13.114-22.767V269.078C407.06,259.719,402.029,250.999,393.945,246.323z M299.448,399.408c-37.253,0-45.448-9.359-48.194-27.886c-0.318-1.978-2.012-3.453-4.044-3.453h-18.202c-2.255,0-4.065,1.804-4.065,4.07c0,23.705,12.904,51.983,74.506,51.983c44.605,0,70.182-17.559,70.182-48.231c0-30.415-20.553-38.503-63.809-44.232c-43.719-5.785-48.161-8.768-48.161-19.007c0-8.436,3.763-19.717,36.144-19.717c28.918,0,39.578,6.231,43.962,25.716c0.385,1.837,2.056,3.176,3.948,3.176h18.271c1.135,0,2.211-0.488,2.979-1.294c0.772-0.854,1.183-1.967,1.075-3.135c-2.827-33.579-25.143-49.226-70.236-49.226c-40.14,0-64.078,16.94-64.078,45.333c0,30.813,23.819,39.334,62.333,43.134c46.092,4.525,49.67,11.256,49.67,20.327C341.729,392.703,329.105,399.408,299.448,399.408z M438.328,101.044c-0.288-0.17-0.646-0.17-0.935,0l-7.767,4.484c-0.292,0.167-0.47,0.477-0.47,0.81v8.979c0,0.333,0.178,0.644,0.47,0.81l7.767,4.484c0.288,0.167,0.646,0.167,0.935,0l7.773-4.484c0.293-0.166,0.47-0.477,0.47-0.81v-8.979c0-0.333-0.177-0.643-0.47-0.81L438.328,101.044z" /></svg> },
  { name: "C#", color: "#9B4F96", svg: <svg viewBox="0 0 32 32" fill="currentColor"><path d="M20.288 14.275l-0.539 2.474h2.091l0.529-2.474zM20.11 10.095h1.045l-0.694 3.314h2.076l0.709-3.314h1.012l-0.694 3.314 2.164-0.005-0.187 0.871h-2.156l-0.515 2.474h2.314l-0.22 0.872h-2.269l-0.725 3.28h-1.037l0.709-3.28h-2.062l-0.694 3.28h-1.012l0.694-3.28h-2.174l0.164-0.872h2.184l0.501-2.469h-2.282l0.172-0.871h2.282zM12.783 9.902c0.894 0.006 1.746 0.179 2.527 0.491l-0.047-0.016v1.476c-0.787-0.445-1.729-0.708-2.731-0.708-0.028 0-0.056 0-0.085 0.001l0.004-0c-0.043-0.002-0.093-0.002-0.143-0.002-1.237 0-2.351 0.522-3.135 1.358l-0.002 0.002c-0.789 0.897-1.271 2.081-1.271 3.377 0 0.089 0.002 0.178 0.007 0.267l-0-0.012c-0.004 0.076-0.007 0.164-0.007 0.253 0 1.222 0.45 2.339 1.193 3.194l-0.005-0.006c0.736 0.789 1.782 1.282 2.943 1.282 0.056 0 0.111-0.001 0.167-0.003l-0.008 0c0.043 0.001 0.094 0.002 0.145 0.002 1.081 0 2.094-0.295 2.962-0.809l-0.027 0.015-0.005 1.35c-0.885 0.44-1.928 0.698-3.030 0.698-0.088 0-0.175-0.002-0.262-0.005l0.013 0c-0.069 0.003-0.149 0.005-0.23 0.005-1.495 0-2.844-0.623-3.802-1.624l-0.002-0.002c-0.944-1.054-1.521-2.454-1.521-3.988 0-0.096 0.002-0.191 0.007-0.285l-0 0.013c-0.004-0.081-0.006-0.175-0.006-0.271 0-1.669 0.652-3.186 1.714-4.31l-0.003 0.003c1.052-1.076 2.518-1.743 4.139-1.743 0.070 0 0.141 0.001 0.211 0.004l-0.010-0q0.075-0.003 0.15-0.005 0.076-0.001 0.152 0zM16 1.004c0 0 0 0-0 0-8.282 0-14.996 6.714-14.996 14.996s6.714 14.996 14.996 14.996c8.282 0 14.996-6.714 14.996-14.996 0-4.141-1.678-7.89-4.392-10.604v0c-2.714-2.714-6.463-4.392-10.604-4.392v0z"></path></svg> },
  { name: "C++", color: "#00599C", svg: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.078 12A5.928 5.928 0 0 1 12 6.078a5.946 5.946 0 0 1 5.129 2.959l-1.499.867 5.027-2.902a1.579 1.579 0 0 0-.543-.575l-7.345-4.24c-.424-.245-1.116-.245-1.539 0l-7.345 4.24c-.422.244-.768.844-.768 1.333v8.48c0 .245.086.517.226.758l3.529-2.038A5.883 5.883 0 0 1 6.078 12z" /><path d="M14.564 10.519A2.971 2.971 0 0 0 12 9.039a2.964 2.964 0 0 0-2.564 4.441L12 12l2.564-1.481z" /><path d="m20.657 7.002-5.046 2.913-1.046.605-.001-.001L12 12l-2.563 1.48A2.964 2.964 0 0 0 12 14.961a2.97 2.97 0 0 0 2.565-1.481l2.563 1.483a5.944 5.944 0 0 1-5.129 2.959 5.926 5.926 0 0 1-5.128-2.962l-3.529 2.038c.14.242.332.453.543.575l7.345 4.24c.423.245 1.115.245 1.539 0l7.345-4.24c.211-.122.403-.333.543-.575.14-.241.226-.513.226-.758V7.76c0-.245-.086-.517-.226-.758zm-2.735 5.327h-.658v.658h-.657v-.658h-.658v-.658h.658v-.658h.657v.658h.658v.658zm2.468 0h-.658v.658h-.658v-.658h-.657v-.658h.657v-.658h.658v.658h.658v.658z" /></svg> },
  { name: "Blender", color: "#E87C0D", svg: <svg viewBox="0 0 128 128" fill="currentColor"><path d="m 66.486416,14.174396 a 7.0007,7.0007 0 0 0 -3.84375,12.65625 l 8.15625,6.125 c -3.262107,0.781693 -6.374385,1.959218 -9.28125,3.46875 l -33.90625,0 a 8.0008,8.0008 0 1 0 0,16 l 17.21875,0 c -0.695024,1.209627 -1.335118,2.466807 -1.90625,3.75 l -33.3124999,26.625 a 8.0039053,8.0039053 0 1 0 9.9999999,12.5 l 20.25,-16.1875 c 3.03277,19.650236 20.031816,34.718754 40.53125,34.718754 22.643424,0 41.000004,-18.356582 41.000004,-41.000004 0,-16.409475 -9.66781,-30.573163 -23.593754,-37.125 l -26.75,-20.0625 a 7.0007,7.0007 0 0 0 -4.5625,-1.46875 z m 14.75,32.59375 c 13.444532,0 24.343754,10.123943 24.343754,22.625 0,12.501057 -10.899222,22.65625 -24.343754,22.65625 -13.444532,0 -24.34375,-10.155193 -24.34375,-22.65625 0,-12.501057 10.899218,-22.625 24.34375,-22.625 z m 0,6.84375 c -9.385806,0 -17,7.054097 -17,15.78125 0,8.727153 7.614194,15.8125 17,15.8125 9.385806,0 17,-7.085347 17,-15.8125 0,-8.727153 -7.614194,-15.78125 -17,-15.78125 z" /></svg> },
  { name: "Maya", color: "#37A5CC", svg: <svg viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M1 1.948 7 1.5l4.994 10.987L13.988 18H10.5l-4.727 -6.913 -4.772 -9.139Zm0 3.24v14.71c1.574 -2.424 2.857 -4.752 3.76 -7.511L1 5.187ZM1.064 22.5c2.955 -0.003 4.125 -0.214 4.65 -1v-7.325c-1.169 3.028 -2.779 5.59 -4.65 8.325Zm13.905 -6.197 2.77 -4.847L22.967 2H16.5l-3.636 8.483 2.105 5.82ZM23 5.04l-5 9.046v5.468a35.72 35.72 0 0 0 2.834 -5.037C21.96 12.081 22.768 9.61 23 7.584V5.039Zm0 8.227a35.322 35.322 0 0 1 -0.804 1.879c-1.174 2.542 -2.66 5.01 -4.15 6.878L19 22.5h4v-9.234Z" clipRule="evenodd" /></svg> },
  { name: "AWS", color: "#FF9900", svg: <svg viewBox="0 0 16 16" fill="currentColor"><g fill="currentColor"><path d="M4.51 7.687c0 .197.02.357.058.475.042.117.096.245.17.384a.233.233 0 01.037.123c0 .053-.032.107-.1.16l-.336.224a.255.255 0 01-.138.048c-.054 0-.107-.026-.16-.074a1.652 1.652 0 01-.192-.251 4.137 4.137 0 01-.164-.315c-.416.491-.937.737-1.565.737-.447 0-.804-.129-1.064-.385-.261-.256-.394-.598-.394-1.025 0-.454.16-.822.484-1.1.325-.278.756-.416 1.304-.416.18 0 .367.016.564.042.197.027.4.07.612.118v-.39c0-.406-.085-.689-.25-.854-.17-.166-.458-.246-.868-.246-.186 0-.377.022-.574.07a4.23 4.23 0 00-.575.181 1.525 1.525 0 01-.186.07.326.326 0 01-.085.016c-.075 0-.112-.054-.112-.166v-.262c0-.085.01-.15.037-.186a.399.399 0 01.15-.113c.185-.096.409-.176.67-.24.26-.07.537-.101.83-.101.633 0 1.096.144 1.394.432.293.288.442.726.442 1.314v1.73h.01zm-2.161.811c.175 0 .356-.032.548-.096.192-.064.362-.182.505-.342a.848.848 0 00.181-.341c.032-.129.054-.283.054-.465V7.03a4.43 4.43 0 00-.49-.09 3.996 3.996 0 00-.5-.033c-.357 0-.617.07-.793.214-.176.144-.26.347-.26.614 0 .25.063.437.196.566.128.133.314.197.559.197zm4.273.577c-.096 0-.16-.016-.202-.054-.043-.032-.08-.106-.112-.208l-1.25-4.127a.938.938 0 01-.048-.214c0-.085.042-.133.127-.133h.522c.1 0 .17.016.207.053.043.032.075.107.107.208l.894 3.535.83-3.535c.026-.106.058-.176.101-.208a.365.365 0 01.213-.053h.426c.1 0 .17.016.212.053.043.032.08.107.102.208l.84 3.578.92-3.578a.459.459 0 01.107-.208.347.347 0 01.208-.053h.495c.085 0 .133.043.133.133 0 .027-.006.054-.01.086a.768.768 0 01-.038.133l-1.283 4.127c-.031.107-.069.177-.111.209a.34.34 0 01-.203.053h-.457c-.101 0-.17-.016-.213-.053-.043-.038-.08-.107-.101-.214L8.213 5.37l-.82 3.439c-.026.107-.058.176-.1.213-.043.038-.118.054-.213.054h-.458zm6.838.144a3.51 3.51 0 01-.82-.096c-.266-.064-.473-.134-.612-.214-.085-.048-.143-.101-.165-.15a.38.38 0 01-.031-.149v-.272c0-.112.042-.166.122-.166a.3.3 0 01.096.016c.032.011.08.032.133.054.18.08.378.144.585.187.213.042.42.064.633.064.336 0 .596-.059.777-.176a.575.575 0 00.277-.508.52.52 0 00-.144-.373c-.095-.102-.276-.193-.537-.278l-.772-.24c-.388-.123-.676-.305-.851-.545a1.275 1.275 0 01-.266-.774c0-.224.048-.422.143-.593.096-.17.224-.32.384-.438.16-.122.34-.213.553-.277.213-.064.436-.091.67-.091.118 0 .24.005.357.021.122.016.234.038.346.06.106.026.208.052.303.085.096.032.17.064.224.096a.461.461 0 01.16.133.289.289 0 01.047.176v.251c0 .112-.042.171-.122.171a.552.552 0 01-.202-.064 2.428 2.428 0 00-1.022-.208c-.303 0-.543.048-.708.15-.165.1-.25.256-.25.475 0 .149.053.277.16.379.106.101.303.202.585.293l.756.24c.383.123.66.294.825.513.165.219.244.47.244.748 0 .23-.047.437-.138.619a1.435 1.435 0 01-.388.47c-.165.133-.362.23-.591.299-.24.075-.49.112-.761.112z" /><path fillRule="evenodd" d="M14.465 11.813c-1.75 1.297-4.294 1.986-6.481 1.986-3.065 0-5.827-1.137-7.913-3.027-.165-.15-.016-.353.18-.235 2.257 1.313 5.04 2.109 7.92 2.109 1.941 0 4.075-.406 6.039-1.239.293-.133.543.192.255.406z" clipRule="evenodd" /><path fillRule="evenodd" d="M15.194 10.98c-.223-.287-1.479-.138-2.048-.069-.17.022-.197-.128-.043-.24 1-.705 2.645-.502 2.836-.267.192.24-.053 1.89-.99 2.68-.143.123-.281.06-.217-.1.212-.53.686-1.72.462-2.003z" clipRule="evenodd" /></g></svg> },
];

const ServicesPage: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const scalableRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const techStackRef = useRef<HTMLDivElement>(null);

  const [openAccordion, setOpenAccordion] = useState<number | null>(0); // Default open first

  const toggleAccordion = (index: number) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  useEffect(() => {
    // Simple fade-in animation for hero
    gsap.fromTo(heroRef.current,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
    );

    // Scalable Section Animation
    const scalableEl = scalableRef.current;
    if (scalableEl) {
      gsap.fromTo(scalableEl.querySelectorAll('.sp-scalable-card, .sp-scalable-img-container'),
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.2,
          scrollTrigger: {
            trigger: scalableEl,
            start: "top 80%",
          }
        }
      );
    }

    // Stagger animation for service cards
    const cards = servicesRef.current?.querySelectorAll('.sp-service-card');
    if (cards) {
      gsap.fromTo(cards,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: servicesRef.current,
            start: "top 80%",
          }
        }
      );
    }

    // Testimonials Animation
    const testimonialCards = testimonialsRef.current?.querySelectorAll('.sp-testimonial-card');
    if (testimonialCards) {
      gsap.fromTo(testimonialCards,
        { opacity: 0, x: -50 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: testimonialsRef.current,
            start: "top 85%",
          }
        }
      );
    }

    // Tech Stack Animation
    const techTags = techStackRef.current?.querySelectorAll('.sp-tech-tag');
    if (techTags) {
      gsap.fromTo(techTags,
        { opacity: 0, scale: 0.5 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: "elastic.out(1, 0.5)",
          scrollTrigger: {
            trigger: techStackRef.current,
            start: "top 90%",
          }
        }
      );
    }

  }, []);

  return (
    <div className="sp-container">
      {/* HERO SECTION */}
      <section className="sp-hero" ref={heroRef}>
        <div className="sp-hero-content">
          <h1 className="sp-h1">Game Development Studio</h1>
          <p className="sp-text" style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>
            We build scalable, immersive, and visually stunning video games for PC, Mobile, and Console.
            <br />
            <strong>Got an idea?</strong>
          </p>
          <a href="/contact" className="sp-btn">Get in Touch</a>
        </div>
      </section>

      {/* CLIENTS SECTION */}
      <div className="sp-clients">
        {/* <div className="sp-section" style={{ padding: '1rem 0' }}>
          <p className="sp-text" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>TRUSTED BY GLOBAL BRANDS</p>
          <div className="sp-client-logos">
            <span className="sp-client-logo">WARNER BROS</span>
            <span className="sp-client-logo">AMAZON</span>
            <span className="sp-client-logo">DISNEY</span>
            <span className="sp-client-logo">2K GAMES</span>
            <span className="sp-client-logo">SONY</span>
          </div>
        </div> */}
      </div>

      {/* SCALABLE SECTION */}
      <section className="sp-section sp-scalable-section" ref={scalableRef}>
        <h2 className="sp-h2">Scalable Video<br />Game Development Studio</h2>
        <p className="sp-text">
          Finding a game development company that truly understands your vision can be challenging.
          That's where we come in. We offer flexible engagement models - from dedicated teams to managed outsourcing
          and outstaffing - designed to fit seamlessly into your production pipeline.
        </p>

        <div className="sp-scalable-grid">
          <div className="sp-scalable-card">
            <h3>Full-Cycle Game Development</h3>
            <p className="sp-text">
              We offer full-cycle game development, from ideation and prototyping to launch, and beyond.
              As a 2D & 3D game development company, we turn concepts into games with technical and creative excellence.
            </p>
          </div>

          <div className="sp-scalable-img-container">
            <img
              src={characterImage}
              alt="Game Characters"
              className="sp-scalable-img"
            />
          </div>

          <div className="sp-scalable-card">
            <h3>Game Co-Development</h3>
            <p className="sp-text">
              As a game development company offering co-development solutions, we embed ourselves within your
              in-house teams, bringing resources, domain expertise, and technical strength at any stage.
            </p>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="sp-section" ref={servicesRef}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="sp-h2">OUR GAME DEVELOPMENT <span style={{ color: 'var(--sp-accent)' }}>SERVICES</span></h2>
          <p className="sp-text">End-to-end solutions tailored to your unique vision.</p>
        </div>

        <div className="sp-services-grid">
          <div className="sp-service-card">
            <span className="sp-service-icon">🖥️</span>
            <h3 className="sp-h3">PC Game Development Services</h3>
            <p className="sp-text">
              Expertly crafting immersive and mechanically deep titles for Windows and macOS. We fuse high-fidelity graphics with seamless performance to deliver standout desktop gaming experiences backed by a proven portfolio.
            </p>
          </div>

          <div className="sp-service-card">
            <span className="sp-service-icon">🎮</span>
            <h3 className="sp-h3">Console Game Development Services</h3>
            <p className="sp-text">
              Specialized development for PlayStation, Xbox, and Nintendo Switch. We optimize gameplay and controls to meet rigorous certification standards, ensuring a flawless launch and native feel on every console platform.
            </p>
          </div>

          <div className="sp-service-card">
            <span className="sp-service-icon">📱</span>
            <h3 className="sp-h3">Mobile Game Development Services</h3>
            <p className="sp-text">
              Building high-performance, engaging mobile games for iOS and Android. From hyper-casual hits to complex mid-core titles, we empower studios to reach global audiences with smooth, optimized player experiences.
            </p>
          </div>

          <div className="sp-service-card">
            <span className="sp-service-icon">🎲</span>
            <h3 className="sp-h3">Unity Gaming Services</h3>
            <p className="sp-text">
              Leveraging Unity's robust ecosystem to build scalable cross-platform games. Our specialists deliver rapid prototypes and polished final products for Mobile, VR, PC, and Console with high efficiency.
            </p>
          </div>

          <div className="sp-service-card">
            <span className="sp-service-icon">u</span>
            <h3 className="sp-h3">Unreal Engine Game Development Services</h3>
            <p className="sp-text">
              Harnessing Unreal Engine 5 for AAA-quality visuals and real-time 3D environments. Perfect for high-fidelity projects requiring advanced lighting, physics, and next-gen graphics on console and PC.
            </p>
          </div>

          <div className="sp-service-card">
            <span className="sp-service-icon">🚀</span>
            <h3 className="sp-h3">LiveOps & Post-Launch Support</h3>
            <p className="sp-text">
              Driving long-term engagement and revenue through data-driven LiveOps. We manage content updates, seasonal events, and monetization strategies to maximize your game's lifecycle and player retention.
            </p>
          </div>
        </div>

        {/* Let's Talk CTA */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <a href="/contact" className="sp-btn" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem' }}>
            Let's Talk
          </a>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="sp-section" style={{ backgroundColor: '#0f0f0f' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="sp-h2" style={{ color: '#fff' }}>WHY GLOBAL STUDIOS CHOOSE <br /><span style={{ color: 'var(--sp-accent)' }}>OUR GAME DEVELOPMENT COMPANY</span></h2>
        </div>

        <div className="sp-services-grid">
          {/* Card 1 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">🏆</span>
            <h3 className="sp-h3">Track Record with Industry Leaders</h3>
            <p className="sp-text">
              Trusted partners to major players like Sony, Ubisoft, and 50+ global brands. Our portfolio spans mobile, PC, XR, and blockchain, consistently delivering market-ready hits through long-term collaboration.
            </p>
          </div>

          {/* Card 2 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">🤖</span>
            <h3 className="sp-h3">Cutting-Edge Tech & AI Integration</h3>
            <p className="sp-text">
              We harness AI-driven pipelines and reusable frameworks to streamline production. Utilizing tools like GitHub Copilot and custom agents, we accelerate delivery while solving complex technical challenges.
            </p>
          </div>

          {/* Card 3 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">👥</span>
            <h3 className="sp-h3">Elite Cross-Functional Teams</h3>
            <p className="sp-text">
              Our experts bring deep mastery in Unity, Unreal, and Houdini. Functioning as a cohesive unit, our artists and engineers integrate seamlessly with your processes to deliver benchmark quality across every module.
            </p>
          </div>

          {/* Card 4 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">👁️</span>
            <h3 className="sp-h3">Transparent & Dependable Delivery</h3>
            <p className="sp-text">
              We build on clarity. With weekly syncs, real-time dashboards, and clear SLAs, we ensure complete project visibility. Our collaborative approach keeps your vision aligned and your project on budget.
            </p>
          </div>

          {/* Card 5 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">📱</span>
            <h3 className="sp-h3">Cross-Platform Optimization</h3>
            <p className="sp-text">
              Consistency is key. Our optimization specialists ensure high-performance experiences across all devices. We verify rigorous standards to guarantee your game feels native on every platform.
            </p>
          </div>

          {/* Card 6 */}
          <div className="sp-service-card">
            <span className="sp-service-icon">🚀</span>
            <h3 className="sp-h3">Sustainable Growth Partnerships</h3>
            <p className="sp-text">
              We don't just ship; we grow with you. acting as an extension of your studio, we provide ongoing LiveOps and strategic support to maximize player retention and drive long-term business success.
            </p>
          </div>
        </div>
      </section>

      {/* PROCESS SECTION (ACCORDION) */}
      <section className="sp-section" style={{ backgroundColor: '#111' }}>
        <h2 className="sp-h2" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          OUR GAME DEVELOPMENT <span style={{ color: 'var(--sp-accent)' }}>PROCESS</span>
        </h2>

        <div className="sp-process-container">
          {processSteps.map((step, index) => (
            <div key={index} className="sp-accordion-item">
              <button
                className="sp-accordion-header"
                onClick={() => toggleAccordion(index)}
              >
                <h3>{step.title}</h3>
                <span className={`sp-accordion-icon ${openAccordion === index ? 'open' : ''}`}>▼</span>
              </button>

              <div className={`sp-accordion-content ${openAccordion === index ? 'open' : ''}`}>
                <div className="sp-process-grid">
                  {step.items.map((item, i) => (
                    <div key={i} className="sp-process-step-detail">
                      <div className="sp-step-icon">{item.icon}</div>
                      <span className="sp-step-title">{item.title}</span>
                      <p className="sp-text" style={{ fontSize: '0.9rem' }}>{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="sp-section sp-testimonials" ref={testimonialsRef}>
        <h2 className="sp-h2" style={{ marginBottom: '2rem' }}>What Clients Say</h2>
        <div className="sp-testimonial-card">
          <span className="sp-quote">"The team at Awful Waffle Studio delivered our game on time and exceeded our quality expectations. Their art team is phenomenal."</span>
          <div className="sp-author">- Alex D., Product Manager at 2K</div>
        </div>
        <div className="sp-testimonial-card">
          <span className="sp-quote">"Professional, scalable, and technically sound. They rescued our project and got it across the finish line."</span>
          <div className="sp-author">- Sarah J., Indie Studio Head</div>
        </div>
      </section>

      {/* TECH STACK SECTION
      <section className="sp-section" ref={techStackRef}>
        <h3 className="sp-h3">Our Technology Stack</h3>
        <div className="sp-tech-stack">
          {techStackItems.map((tech, index) => (
            <div
              key={index}
              className="sp-tech-item"
              onMouseEnter={(e) => {
                const icon = e.currentTarget.querySelector('.sp-tech-icon') as HTMLElement;
                if (icon) icon.style.color = tech.color;
              }}
              onMouseLeave={(e) => {
                const icon = e.currentTarget.querySelector('.sp-tech-icon') as HTMLElement;
                if (icon) icon.style.color = '#555';
              }}
            >
              <div className="sp-tech-icon" style={{ color: '#555', transition: 'color 0.3s' }}>
                {tech.svg}
              </div>
              <span className="sp-tech-name">{tech.name}</span>
            </div>
          ))}
        </div>
      </section> */}
    </div>
  );
};

export default ServicesPage;
