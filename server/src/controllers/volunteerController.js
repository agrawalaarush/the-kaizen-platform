const volunteerService = require("../services/volunteerService");

const volunteerForIdea = async (req, res) => {
  const volunteer = await volunteerService.volunteerForIdea(
    req.params.id,
    req.user
  );

  res.status(201).json({ success: true, volunteer });
};

const getMyVolunteering = async (req, res) => {
  const volunteering = await volunteerService.getMyVolunteering(req.user.id);

  res.status(200).json({ success: true, volunteering });
};

const updateVolunteerProgress = async (req, res) => {
  const volunteer = await volunteerService.updateVolunteerProgress(
    req.params.id,
    req.body.progress,
    req.user.id
  );

  res.status(200).json({ success: true, volunteer });
};

const getIdeaVolunteers = async (req, res) => {
  const volunteers = await volunteerService.getIdeaVolunteers(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    volunteers,
    count: volunteers.length,
  });
};

module.exports = {
  volunteerForIdea,
  getMyVolunteering,
  updateVolunteerProgress,
  getIdeaVolunteers,
};
