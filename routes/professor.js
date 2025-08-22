var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  
  return res.json({
    username: username,
    name: "professorname",    
    college: "Islington College",
    tech: ["JavaScript", "Express" , "React"]
   });
});

module.exports = router;
