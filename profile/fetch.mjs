import fs from 'node:fs/promises';
const cfg=JSON.parse(await fs.readFile('profile/config.json','utf8'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('GITHUB_TOKEN missing; live fetch skipped. Cards will be labelled SAMPLE DATA.');process.exit(0);}
const query=`query($login:String!){user(login:$login){login name avatarUrl followers{totalCount} repositories(ownerAffiliations:OWNER,first:100,isFork:false){totalCount nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}} contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}} pullRequests(states:[OPEN,CLOSED,MERGED]){totalCount} issues(states:[OPEN,CLOSED]){totalCount}}}`;
const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:cfg.username}})});
if(!res.ok)throw Error('GitHub GraphQL '+res.status);
const j=await res.json();if(j.errors?.length)throw Error(j.errors.map(e=>e.message).join('; '));
const u=j.data.user;if(!u)throw Error('GitHub user not found');
const repos=u.repositories.nodes,langs=new Map();
for(const r of repos)for(const e of r.languages.edges){const p=langs.get(e.node.name)||{name:e.node.name,size:0,color:e.node.color};p.size+=e.size;langs.set(e.node.name,p);}
const weeks=u.contributionsCollection.contributionCalendar.weeks,days=weeks.flatMap(w=>w.contributionDays);
let best=0,run=0,bestStart='',bestEnd='',start='';
for(const d of days){if(d.contributionCount){if(!run)start=d.date;run++;if(run>best){best=run;bestStart=start;bestEnd=d.date;}}else run=0;}
let current=0,idx=days.length-1;const today=new Date().toISOString().slice(0,10);if(days[idx]?.date===today&&days[idx].contributionCount===0)idx--;for(let i=idx;i>=0&&days[i].contributionCount>0;i--)current++;
const data={sample:false,fetchedAt:new Date().toISOString(),stats:{commits:u.contributionsCollection.totalCommitContributions,pullRequests:u.pullRequests.totalCount,issues:u.issues.totalCount,stars:repos.reduce((s,r)=>s+r.stargazerCount,0),repos:u.repositories.totalCount,followers:u.followers.totalCount},languages:[...langs.values()].sort((a,b)=>b.size-a.size),calendar:{total:u.contributionsCollection.contributionCalendar.totalContributions,weeks},streak:{current,longest:best,longestStart:bestStart,longestEnd:bestEnd}};
await fs.mkdir('profile/data',{recursive:true});await fs.writeFile('profile/data/github.json',JSON.stringify(data,null,2));console.log('Fetched live GitHub profile metrics.');
