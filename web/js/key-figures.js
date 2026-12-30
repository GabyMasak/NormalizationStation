/* Reusable figures for NormalizationStation */
(() => {
const students={title:'Students',columns:['StudentID','SchoolEmail','StudentName'],rows:[[101,'alex1@school.edu','Alex Smith'],[102,'jordan@school.edu','Jordan Lee'],[103,'alex2@school.edu','Alex Smith']]};
const artificial={title:'Students',columns:['StudentRecordID','StudentName','SchoolEmail'],rows:[[1001,'Alex Smith','alex1@school.edu'],[1002,'Jordan Lee','jordan@school.edu'],[1003,'Alex Smith','alex2@school.edu']]};
const enroll={title:'Enrollments',columns:['StudentID','CourseID','EnrollmentDate'],rows:[[101,201,'09/01'],[101,202,'09/01'],[102,201,'09/02'],[103,203,'09/03']]};
const courses={title:'Courses',columns:['CourseID','CourseName'],rows:[[201,'Database Design'],[202,'Data Modeling'],[203,'SQL Fundamentals']]};
const configs={
keys_superkey:{title:'Superkey',note:'StudentID + StudentName is a superkey. StudentName is unnecessary.',tables:[[students,{StudentID:'gold',StudentName:'purple'}]]},
keys_superkey_extra:{title:'Extra columns',note:'Removing StudentName leaves the minimal superkey StudentID.',tables:[[students,{StudentID:'gold',StudentName:'purple'}]]},
keys_candidate:{title:'Candidate keys',note:'StudentID and SchoolEmail are separate minimal superkeys, assuming both are required and unique.',tables:[[students,{StudentID:'gold',SchoolEmail:'green'}]]},
keys_alternate:{title:'Alternate key',note:'StudentID is selected as primary; SchoolEmail remains an alternate key.',tables:[[students,{StudentID:'gold',SchoolEmail:'green'}]]},
keys_natural:{title:'Natural key',note:'Here StudentID represents an existing school-issued number.',tables:[[students,{StudentID:'green'}]]},
keys_artificial:{title:'Artificial / surrogate key',note:'StudentRecordID is generated for the database.',tables:[[artificial,{StudentRecordID:'purple'}]]},
keys_artificial_example:{title:'Same name, different IDs',note:'Both Alex Smith records have distinct generated IDs.',tables:[[artificial,{StudentRecordID:'purple'}]]},
keys_composite:{title:'Composite candidate key',note:'StudentID + CourseID uniquely identifies each enrollment under the one-enrollment-per-course assumption.',tables:[[enroll,{StudentID:'purple',CourseID:'purple'}]]},
keys_foreign:{title:'Foreign keys',note:'Enrollments.StudentID references Students.StudentID; Enrollments.CourseID references Courses.CourseID.',tables:[[students,{StudentID:'gold'}],[enroll,{StudentID:'blue',CourseID:'blue'}],[courses,{CourseID:'gold'}]]},
keys_relationships:{title:'Multiple roles',note:'StudentID and CourseID are foreign keys and together can form the composite primary key of Enrollments.',tables:[[students,{StudentID:'gold'}],[enroll,{StudentID:'blue',CourseID:'blue'}],[courses,{CourseID:'gold'}]]},
keys_summary:{title:'Key types summary',note:'Keys can overlap in their roles and properties.',tables:[[students,{StudentID:'gold',SchoolEmail:'green'}],[enroll,{StudentID:'purple',CourseID:'purple'}]]}
};
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e}
function tableFigure(data,colors){const box=element('div',undefined,'kf-tablebox');box.append(element('div',data.title,'kf-tabletitle'));const table=element('table');const thead=element('thead'),head=element('tr');data.columns.forEach(c=>head.append(element('th',c,colors[c]||'')));thead.append(head);table.append(thead);const tbody=element('tbody');data.rows.forEach(row=>{const tr=element('tr');row.forEach((value,i)=>tr.append(element('td',value,colors[data.columns[i]]||'')));tbody.append(tr)});table.append(tbody);box.append(table);return box}
window.showKeyFigure=function(id){const root=document.getElementById('key-figure-content'),config=configs[id];if(!root||!config)return;root.replaceChildren();root.append(element('h2',config.title));const figures=element('div',undefined,'kf-tables');config.tables.forEach(([data,colors])=>figures.append(tableFigure(data,colors)));root.append(figures,element('p',config.note,'kf-note'))};
})();
